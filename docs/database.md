# Database

```mermaid
erDiagram
    Carrier ||--o{ RateContract : has
    RateContract ||--o{ RateSlab : prices
    Lane ||--o{ RateSlab : "priced on"
    Carrier ||--o{ Shipment : carries
    Lane ||--o{ Shipment : "moves on"
    Shipment ||--o{ WeighbridgeRecord : weighed
    Shipment ||--o{ ProofOfDelivery : delivered
    Shipment ||--o{ GateLog : "gated in and out"
    Carrier ||--o{ Invoice : bills
    Invoice ||--|{ InvoiceLine : contains
    Shipment |o--o{ InvoiceLine : "billed by"
    AuditRun ||--o{ AuditFinding : produces
    Invoice ||--o{ AuditFinding : "flagged by"
    Invoice ||--o{ Dispute : raises
    Dispute |o--o{ AuditFinding : covers
```

`ToleranceSetting` holds the configurable thresholds (₹100 on amounts, 2% on weight).

`0003_AuditTraceability.sql` added what the audit needs to be traceable: the contract version behind each finding, minimum freight, a `NeedsVerification` invoice status, extraction confidence and file hash on invoices, and disputed and accepted amounts on disputes (alongside the recovered amount).

## Design points

- Contracts are versioned with `ValidFrom` and `ValidTo`, so an invoice can be checked against the rate valid on its shipment date.
- `Invoice.InvoiceNo` is not unique, so that duplicate invoices can be stored and flagged.
- `InvoiceLine.ShipmentReference` keeps what the carrier printed even when no shipment matches.
- Money is `DECIMAL(18,2)`, weight `DECIMAL(12,3)`, rate per kg `DECIMAL(18,4)`.

## Scripts

Scripts are in `backend/FreightAudit.Data/Scripts`. In Development the API applies new ones at startup and records them in `dbo.SchemaVersions`.

To apply them by hand in SSMS, create the `FreightAudit` database and run the files in number order.

Once a script has been applied anywhere, do not edit it. Add the next numbered script.
