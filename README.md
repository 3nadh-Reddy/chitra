# Freight Invoice Audit Assistant

Checks carrier freight invoices against the contracted rate, weighbridge weight, proof of delivery and gate logs, so that only invoices with a mismatch need human review.

**Current state: sample data and read screens.** Rate cards, shipments and invoices can be loaded from the [sample workbook](sample-data/README.md) and viewed. Invoice extraction, audit rules, evidence packs and the carrier scorecard are not built yet.

## Problem statement

A company shipping through 20 or more carriers receives about 4,000 freight invoices a month. Each should match the contracted rate, the actual shipment weight and the delivery proof. Those records sit in separate places (Excel rate cards, TMS and weighbridge records, gate logs, delivery proofs), so checking an invoice means comparing them by hand.

- Only about 15% of invoices are audited. The other 85% are paid as billed.
- About 5% of invoices carry errors, overpaying an estimated ₹5 lakh a month (about ₹60 lakh a year).
- Invoice layouts differ by carrier (PDF, email, portal), so even reading one is manual work.
- Contracts are amended mid-year without finance always being told, so invoices can be checked against outdated rates.
- Each dispute takes 2 to 3 weeks of emails.
- There is no carrier-wise view of billing accuracy to use in rate negotiations.

**Users:** logistics finance and accounts payable teams who audit and pay invoices, and logistics managers who negotiate carrier rates.

**Guiding principle:** check everything, review only what's wrong.

### What to build

1. Read each carrier invoice (PDF, email or portal upload) and extract its weight, rate, surcharges and shipment ID.
2. Audit every invoice against the contract rate card, weighbridge weight, proof of delivery and gate logs.
3. Flag overcharges by type and amount:
   - Billed weight above weighbridge weight
   - Rate per kg above contract
   - Fuel surcharge above contract
   - Excess detention hours
   - Excess or duplicate loading charges
   - Short delivery billed in full
   - Duplicate invoice
4. Approve matching invoices for payment and send only flagged ones for human review.
5. Generate an evidence pack for each dispute: contract rate, weight record and delivery proof.
6. Build a carrier-wise billing accuracy scorecard.

### Constraints

- Check each invoice against the rate valid on its shipment date, so contracts need versions with validity dates.
- Extraction must cope with each carrier's invoice layout.
- Tolerances must be configurable so rounding differences aren't flagged. The sample uses ₹100, and 2% on weight.

### Scope

Road freight with weight-based rates is enough to prove the idea. A prototype can start with 3 carriers and 2 lanes. Matching accuracy and clear evidence matter more than carrier integrations. Synthetic invoices, rate cards and delivery proofs are acceptable.

### Success targets

| Measure | Today | Target |
|---|---|---|
| Audit coverage | 15% | 100% |
| Invoices needing human review | n/a | About 10% |
| Manual audit effort per month | About 120 hours | About 20 hours |
| Dispute resolution time | 2 to 3 weeks | Under 5 days |

### Expected demo flow

One month's invoices, from upload to recovered overcharges:

1. Show the rate card, shipment records with weighbridge weights, and the month's invoices.
2. Upload a PDF invoice and show the extracted fields.
3. Run the audit across all invoices.
4. Show the summary: flagged vs approved, total billed, payable per contract and overcharge caught.
5. Drill into a weight overcharge, a rate overcharge and a fuel surcharge overcharge.
6. Show a duplicate invoice, a short-delivery billing, excess detention hours and a double loading charge.
7. Generate the evidence pack for one dispute.
8. Close with the carrier scorecard.

## Stack

- React, TypeScript, Vite, Tailwind CSS
- .NET 10 Web API, Dapper, Hangfire, Serilog, Swagger
- SQL Server

## Prerequisites

- .NET SDK 10
- Node.js 24
- SQL Server (the default configuration targets a local `.\SQLEXPRESS` with Windows authentication)

## Run

Backend (http://localhost:5094):

```powershell
dotnet run --project backend/FreightAudit.Api --launch-profile http
```

Frontend (http://localhost:5173), in a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

In Development the API creates the `FreightAudit` database and applies the schema on startup.

To load the sample data (safe to repeat):

```powershell
dotnet run --project backend/FreightAudit.Api --launch-profile http -- import
```

| URL | Purpose |
|---|---|
| http://localhost:5094/swagger | API explorer (Development only) |
| http://localhost:5094/hangfire | Background job dashboard (local requests only) |
| http://localhost:5094/health | Health check, including the database |
| http://localhost:5173/components | UI component showcase |

## Configuration

To use a different SQL Server, set the connection string without editing tracked files:

```powershell
$env:ConnectionStrings__FreightAudit = "Server=...;Database=FreightAudit;..."
```

Logs are written to the console and to `backend/FreightAudit.Api/logs/`.

## Documentation

- [Architecture](docs/architecture.md)
- [Database](docs/database.md)
