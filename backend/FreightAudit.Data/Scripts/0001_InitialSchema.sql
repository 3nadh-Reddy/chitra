-- Base schema for freight invoice audit. Safe to re-run (each object is created only if missing).

-- Master data ----------------------------------------------------------------
IF OBJECT_ID(N'dbo.Carrier') IS NULL
CREATE TABLE dbo.Carrier (
    Id            INT IDENTITY(1,1) CONSTRAINT PK_Carrier PRIMARY KEY,
    Code          NVARCHAR(20)  NOT NULL CONSTRAINT UQ_Carrier_Code UNIQUE,
    Name          NVARCHAR(200) NOT NULL,
    Email         NVARCHAR(254) NULL,
    Gstin         NVARCHAR(15)  NULL,
    IsActive      BIT           NOT NULL CONSTRAINT DF_Carrier_IsActive DEFAULT 1,
    CreatedAtUtc  DATETIME2(0)  NOT NULL CONSTRAINT DF_Carrier_CreatedAtUtc DEFAULT SYSUTCDATETIME()
);

IF OBJECT_ID(N'dbo.Lane') IS NULL
CREATE TABLE dbo.Lane (
    Id          INT IDENTITY(1,1) CONSTRAINT PK_Lane PRIMARY KEY,
    Origin      NVARCHAR(100) NOT NULL,
    Destination NVARCHAR(100) NOT NULL,
    CONSTRAINT UQ_Lane_Route UNIQUE (Origin, Destination)
);

-- Contracts (versioned: an invoice is checked against the version valid on the shipment date) --
IF OBJECT_ID(N'dbo.RateContract') IS NULL
CREATE TABLE dbo.RateContract (
    Id                     INT IDENTITY(1,1) CONSTRAINT PK_RateContract PRIMARY KEY,
    CarrierId              INT           NOT NULL CONSTRAINT FK_RateContract_Carrier REFERENCES dbo.Carrier(Id),
    ContractNo             NVARCHAR(50)  NOT NULL,
    Version                INT           NOT NULL CONSTRAINT DF_RateContract_Version DEFAULT 1,
    ValidFrom              DATE          NOT NULL,
    ValidTo                DATE          NULL,
    FuelSurchargePct       DECIMAL(5,2)  NOT NULL,
    FreeDetentionHours     DECIMAL(6,2)  NOT NULL,
    DetentionRatePerHour   DECIMAL(18,2) NOT NULL,
    LoadingCharge          DECIMAL(18,2) NOT NULL,
    CONSTRAINT UQ_RateContract_Version UNIQUE (CarrierId, ContractNo, Version),
    CONSTRAINT CK_RateContract_Validity CHECK (ValidTo IS NULL OR ValidTo >= ValidFrom)
);

IF OBJECT_ID(N'dbo.RateSlab') IS NULL
CREATE TABLE dbo.RateSlab (
    Id             INT IDENTITY(1,1) CONSTRAINT PK_RateSlab PRIMARY KEY,
    RateContractId INT           NOT NULL CONSTRAINT FK_RateSlab_RateContract REFERENCES dbo.RateContract(Id),
    LaneId         INT           NOT NULL CONSTRAINT FK_RateSlab_Lane REFERENCES dbo.Lane(Id),
    MinWeightKg    DECIMAL(12,3) NOT NULL,
    MaxWeightKg    DECIMAL(12,3) NULL,
    RatePerKg      DECIMAL(18,4) NOT NULL,
    CONSTRAINT UQ_RateSlab_Range UNIQUE (RateContractId, LaneId, MinWeightKg),
    CONSTRAINT CK_RateSlab_Range CHECK (MaxWeightKg IS NULL OR MaxWeightKg > MinWeightKg)
);

-- Shipment evidence ----------------------------------------------------------
IF OBJECT_ID(N'dbo.Shipment') IS NULL
CREATE TABLE dbo.Shipment (
    Id                 INT IDENTITY(1,1) CONSTRAINT PK_Shipment PRIMARY KEY,
    ShipmentNo         NVARCHAR(50)  NOT NULL CONSTRAINT UQ_Shipment_ShipmentNo UNIQUE,
    CarrierId          INT           NOT NULL CONSTRAINT FK_Shipment_Carrier REFERENCES dbo.Carrier(Id),
    LaneId             INT           NOT NULL CONSTRAINT FK_Shipment_Lane REFERENCES dbo.Lane(Id),
    ShipmentDate       DATE          NOT NULL,
    BookedWeightKg     DECIMAL(12,3) NOT NULL,
    PackagesDispatched INT           NOT NULL
);

IF OBJECT_ID(N'dbo.WeighbridgeRecord') IS NULL
CREATE TABLE dbo.WeighbridgeRecord (
    Id          INT IDENTITY(1,1) CONSTRAINT PK_WeighbridgeRecord PRIMARY KEY,
    ShipmentId  INT           NOT NULL CONSTRAINT FK_WeighbridgeRecord_Shipment REFERENCES dbo.Shipment(Id),
    TicketNo    NVARCHAR(50)  NOT NULL,
    GrossKg     DECIMAL(12,3) NOT NULL,
    TareKg      DECIMAL(12,3) NOT NULL,
    NetKg       AS (GrossKg - TareKg) PERSISTED,
    WeighedAt   DATETIME2(0)  NOT NULL
);

IF OBJECT_ID(N'dbo.ProofOfDelivery') IS NULL
CREATE TABLE dbo.ProofOfDelivery (
    Id                INT IDENTITY(1,1) CONSTRAINT PK_ProofOfDelivery PRIMARY KEY,
    ShipmentId        INT           NOT NULL CONSTRAINT FK_ProofOfDelivery_Shipment REFERENCES dbo.Shipment(Id),
    DeliveredAt       DATETIME2(0)  NOT NULL,
    PackagesDelivered INT           NOT NULL,
    DocumentPath      NVARCHAR(400) NULL,
    Remarks           NVARCHAR(500) NULL
);

IF OBJECT_ID(N'dbo.GateLog') IS NULL
CREATE TABLE dbo.GateLog (
    Id         INT IDENTITY(1,1) CONSTRAINT PK_GateLog PRIMARY KEY,
    ShipmentId INT          NOT NULL CONSTRAINT FK_GateLog_Shipment REFERENCES dbo.Shipment(Id),
    GateType   NVARCHAR(20) NOT NULL CONSTRAINT CK_GateLog_GateType CHECK (GateType IN (N'Origin', N'Destination')),
    InAt       DATETIME2(0) NOT NULL,
    OutAt      DATETIME2(0) NULL
);

-- Billing --------------------------------------------------------------------
-- InvoiceNo is deliberately not unique: duplicate invoices must be stored so they can be flagged.
IF OBJECT_ID(N'dbo.Invoice') IS NULL
CREATE TABLE dbo.Invoice (
    Id             INT IDENTITY(1,1) CONSTRAINT PK_Invoice PRIMARY KEY,
    CarrierId      INT           NOT NULL CONSTRAINT FK_Invoice_Carrier REFERENCES dbo.Carrier(Id),
    InvoiceNo      NVARCHAR(50)  NOT NULL,
    InvoiceDate    DATE          NOT NULL,
    SourceType     NVARCHAR(20)  NOT NULL CONSTRAINT CK_Invoice_SourceType CHECK (SourceType IN (N'Pdf', N'Email', N'Portal')),
    SourceFilePath NVARCHAR(400) NULL,
    Status         NVARCHAR(30)  NOT NULL CONSTRAINT DF_Invoice_Status DEFAULT N'Received'
        CONSTRAINT CK_Invoice_Status CHECK (Status IN (N'Received', N'Extracted', N'Approved', N'Flagged', N'Disputed', N'Settled')),
    TotalAmount    DECIMAL(18,2) NOT NULL,
    ReceivedAtUtc  DATETIME2(0)  NOT NULL CONSTRAINT DF_Invoice_ReceivedAtUtc DEFAULT SYSUTCDATETIME()
);

IF OBJECT_ID(N'dbo.InvoiceLine') IS NULL
CREATE TABLE dbo.InvoiceLine (
    Id                  INT IDENTITY(1,1) CONSTRAINT PK_InvoiceLine PRIMARY KEY,
    InvoiceId           INT           NOT NULL CONSTRAINT FK_InvoiceLine_Invoice REFERENCES dbo.Invoice(Id),
    ShipmentId          INT           NULL CONSTRAINT FK_InvoiceLine_Shipment REFERENCES dbo.Shipment(Id),
    ShipmentReference   NVARCHAR(50)  NOT NULL, -- as printed on the invoice, even if no shipment matches
    BilledWeightKg      DECIMAL(12,3) NOT NULL,
    RatePerKg           DECIMAL(18,4) NOT NULL,
    FreightAmount       DECIMAL(18,2) NOT NULL,
    FuelSurchargePct    DECIMAL(5,2)  NOT NULL,
    FuelSurchargeAmount DECIMAL(18,2) NOT NULL,
    DetentionHours      DECIMAL(6,2)  NOT NULL DEFAULT 0,
    DetentionAmount     DECIMAL(18,2) NOT NULL DEFAULT 0,
    LoadingAmount       DECIMAL(18,2) NOT NULL DEFAULT 0,
    TotalAmount         DECIMAL(18,2) NOT NULL
);

-- Audit and disputes ---------------------------------------------------------
IF OBJECT_ID(N'dbo.AuditRun') IS NULL
CREATE TABLE dbo.AuditRun (
    Id             INT IDENTITY(1,1) CONSTRAINT PK_AuditRun PRIMARY KEY,
    Status         NVARCHAR(20) NOT NULL CONSTRAINT CK_AuditRun_Status CHECK (Status IN (N'Queued', N'Running', N'Completed', N'Failed')),
    StartedAtUtc   DATETIME2(0) NOT NULL CONSTRAINT DF_AuditRun_StartedAtUtc DEFAULT SYSUTCDATETIME(),
    CompletedAtUtc DATETIME2(0) NULL
);

IF OBJECT_ID(N'dbo.Dispute') IS NULL
CREATE TABLE dbo.Dispute (
    Id                  INT IDENTITY(1,1) CONSTRAINT PK_Dispute PRIMARY KEY,
    InvoiceId           INT           NOT NULL CONSTRAINT FK_Dispute_Invoice REFERENCES dbo.Invoice(Id),
    Status              NVARCHAR(20)  NOT NULL CONSTRAINT CK_Dispute_Status CHECK (Status IN (N'Open', N'Sent', N'Resolved', N'Rejected')),
    RaisedAtUtc         DATETIME2(0)  NOT NULL CONSTRAINT DF_Dispute_RaisedAtUtc DEFAULT SYSUTCDATETIME(),
    ResolvedAtUtc       DATETIME2(0)  NULL,
    RecoveredAmount     DECIMAL(18,2) NULL,
    EvidencePackPath    NVARCHAR(400) NULL
);

IF OBJECT_ID(N'dbo.AuditFinding') IS NULL
CREATE TABLE dbo.AuditFinding (
    Id               INT IDENTITY(1,1) CONSTRAINT PK_AuditFinding PRIMARY KEY,
    AuditRunId       INT           NOT NULL CONSTRAINT FK_AuditFinding_AuditRun REFERENCES dbo.AuditRun(Id),
    InvoiceId        INT           NOT NULL CONSTRAINT FK_AuditFinding_Invoice REFERENCES dbo.Invoice(Id),
    InvoiceLineId    INT           NULL CONSTRAINT FK_AuditFinding_InvoiceLine REFERENCES dbo.InvoiceLine(Id),
    DisputeId        INT           NULL CONSTRAINT FK_AuditFinding_Dispute REFERENCES dbo.Dispute(Id),
    ErrorType        NVARCHAR(50)  NOT NULL CONSTRAINT CK_AuditFinding_ErrorType CHECK (ErrorType IN (
        N'WeightAboveWeighbridge', N'RateAboveContract', N'FuelSurchargeAboveContract', N'ExcessDetention',
        N'ExcessLoading', N'ShortDeliveryBilledInFull', N'DuplicateInvoice')),
    ExpectedValue    DECIMAL(18,4) NULL,
    BilledValue      DECIMAL(18,4) NULL,
    OverchargeAmount DECIMAL(18,2) NOT NULL,
    CreatedAtUtc     DATETIME2(0)  NOT NULL CONSTRAINT DF_AuditFinding_CreatedAtUtc DEFAULT SYSUTCDATETIME()
);

IF OBJECT_ID(N'dbo.ToleranceSetting') IS NULL
CREATE TABLE dbo.ToleranceSetting (
    SettingKey   NVARCHAR(50)  CONSTRAINT PK_ToleranceSetting PRIMARY KEY,
    SettingValue DECIMAL(18,4) NOT NULL,
    Description  NVARCHAR(200) NOT NULL
);

-- Lookup indexes -------------------------------------------------------------
IF INDEXPROPERTY(OBJECT_ID(N'dbo.Invoice'), N'IX_Invoice_Carrier_InvoiceNo', 'IndexID') IS NULL
    CREATE INDEX IX_Invoice_Carrier_InvoiceNo ON dbo.Invoice (CarrierId, InvoiceNo);
IF INDEXPROPERTY(OBJECT_ID(N'dbo.Invoice'), N'IX_Invoice_Status', 'IndexID') IS NULL
    CREATE INDEX IX_Invoice_Status ON dbo.Invoice (Status);
IF INDEXPROPERTY(OBJECT_ID(N'dbo.InvoiceLine'), N'IX_InvoiceLine_InvoiceId', 'IndexID') IS NULL
    CREATE INDEX IX_InvoiceLine_InvoiceId ON dbo.InvoiceLine (InvoiceId);
IF INDEXPROPERTY(OBJECT_ID(N'dbo.InvoiceLine'), N'IX_InvoiceLine_ShipmentId', 'IndexID') IS NULL
    CREATE INDEX IX_InvoiceLine_ShipmentId ON dbo.InvoiceLine (ShipmentId);
IF INDEXPROPERTY(OBJECT_ID(N'dbo.Shipment'), N'IX_Shipment_Carrier_Date', 'IndexID') IS NULL
    CREATE INDEX IX_Shipment_Carrier_Date ON dbo.Shipment (CarrierId, ShipmentDate);
IF INDEXPROPERTY(OBJECT_ID(N'dbo.WeighbridgeRecord'), N'IX_WeighbridgeRecord_ShipmentId', 'IndexID') IS NULL
    CREATE INDEX IX_WeighbridgeRecord_ShipmentId ON dbo.WeighbridgeRecord (ShipmentId);
IF INDEXPROPERTY(OBJECT_ID(N'dbo.ProofOfDelivery'), N'IX_ProofOfDelivery_ShipmentId', 'IndexID') IS NULL
    CREATE INDEX IX_ProofOfDelivery_ShipmentId ON dbo.ProofOfDelivery (ShipmentId);
IF INDEXPROPERTY(OBJECT_ID(N'dbo.GateLog'), N'IX_GateLog_ShipmentId', 'IndexID') IS NULL
    CREATE INDEX IX_GateLog_ShipmentId ON dbo.GateLog (ShipmentId);
IF INDEXPROPERTY(OBJECT_ID(N'dbo.AuditFinding'), N'IX_AuditFinding_InvoiceId', 'IndexID') IS NULL
    CREATE INDEX IX_AuditFinding_InvoiceId ON dbo.AuditFinding (InvoiceId);
IF INDEXPROPERTY(OBJECT_ID(N'dbo.AuditFinding'), N'IX_AuditFinding_AuditRunId', 'IndexID') IS NULL
    CREATE INDEX IX_AuditFinding_AuditRunId ON dbo.AuditFinding (AuditRunId);
