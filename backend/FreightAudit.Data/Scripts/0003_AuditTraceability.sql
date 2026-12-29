-- Traceability and review fields needed by the audit. Safe to re-run.

IF COL_LENGTH(N'dbo.AuditFinding', N'RateContractId') IS NULL
    ALTER TABLE dbo.AuditFinding ADD RateContractId INT NULL
        CONSTRAINT FK_AuditFinding_RateContract REFERENCES dbo.RateContract(Id);

IF COL_LENGTH(N'dbo.RateContract', N'MinimumFreight') IS NULL
    ALTER TABLE dbo.RateContract ADD MinimumFreight DECIMAL(18,2) NOT NULL
        CONSTRAINT DF_RateContract_MinimumFreight DEFAULT 0;

IF COL_LENGTH(N'dbo.Invoice', N'ExtractionConfidence') IS NULL
    ALTER TABLE dbo.Invoice ADD ExtractionConfidence DECIMAL(5,4) NULL;

-- SHA-256 of the source document, as hex.
IF COL_LENGTH(N'dbo.Invoice', N'FileHash') IS NULL
    ALTER TABLE dbo.Invoice ADD FileHash CHAR(64) NULL;

IF COL_LENGTH(N'dbo.Dispute', N'DisputedAmount') IS NULL
    ALTER TABLE dbo.Dispute ADD DisputedAmount DECIMAL(18,2) NULL;

IF COL_LENGTH(N'dbo.Dispute', N'AcceptedAmount') IS NULL
    ALTER TABLE dbo.Dispute ADD AcceptedAmount DECIMAL(18,2) NULL;

-- NeedsVerification: evidence is missing or extraction is uncertain, so the invoice cannot be auto-approved.
ALTER TABLE dbo.Invoice DROP CONSTRAINT IF EXISTS CK_Invoice_Status;
ALTER TABLE dbo.Invoice ADD CONSTRAINT CK_Invoice_Status CHECK (Status IN
    (N'Received', N'Extracted', N'NeedsVerification', N'Approved', N'Flagged', N'Disputed', N'Settled'));
