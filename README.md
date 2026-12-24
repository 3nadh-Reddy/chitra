# Freight Invoice Audit Assistant

Checks carrier freight invoices against the contracted rate, weighbridge weight, proof of delivery and gate logs, so that only invoices with a mismatch need human review.

**Current state: foundation.** Architecture, database schema, UI components and a Carriers reference feature are in place. Invoice extraction, audit rules, evidence packs and the carrier scorecard are not built yet.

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
