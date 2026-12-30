# Sample data

Fictional data for November 2026: 3 carriers, 2 lanes, 5 contract versions, 25 shipments and 25 invoices.

| File | Contents |
|---|---|
| `freight-sample.xlsx` | Rate cards, shipments, weighbridge, proof of delivery, gate logs and invoices |
| `expected-findings.csv` | The answer key: what the audit must flag, and the amount |
| `GenerateSampleData.cs` | Writes the workbook. Edit it, not the workbook |

From the repository root:

```powershell
dotnet run sample-data/GenerateSampleData.cs                 # rebuild the workbook
dotnet run --project backend/FreightAudit.Api --launch-profile http -- import   # load it into SQL Server
```

The import only adds rows that are missing. It does not update or delete existing rows, so after changing values in the generator, load them into an empty database.

## Billing rules the amounts assume

These are our assumptions, to be replaced by real contract terms when known.

- **Contract version:** the one valid on the shipment date, not the invoice date.
- **Weight slab:** chosen by weighbridge weight (over the minimum, up to and including the maximum).
- **Freight:** weight × rate per kg, at least the minimum freight. **Fuel surcharge:** a percentage of freight. No GST.
- **Detention:** for each gate visit, hours beyond the free hours × the hourly rate.
- **Loading:** charged once per shipment.
- **Short delivery:** freight and fuel surcharge are payable in proportion to the packages delivered.
- **Duplicate:** the whole total of the later invoice is an overcharge.
- **Tolerance:** billed weight up to 2% above the weighbridge is accepted as billed. Differences up to ₹100 are ignored.

## Splitting one invoice into findings

So that no rupee is counted twice, with `f` the contract fuel percentage and the accepted weight being the weighbridge weight (or the billed weight when within tolerance):

| Order | Finding | Amount |
|---|---|---|
| 1 | Weight | (billed − accepted weight) × billed rate × (1 + f) |
| 2 | Rate | accepted weight × (billed − contract rate) × (1 + f) |
| 3 | Short delivery | accepted weight × contract rate × (1 + f) × share not delivered |
| 4 | Fuel surcharge | (billed − contract percentage) × billed freight |
| 5 | Detention | billed − payable detention |
| 6 | Loading | billed − contract loading charge |

## What the set covers

17 invoices are correct and 8 should be flagged (9 findings, ₹51,720.50).

Cases that should **not** be flagged:

- `SFC/INV/0008` bills 605 kg against 600 kg weighed, within tolerance.
- `DRL/INV/0016` is dated after the DRL rate change but bills the old rate correctly, because it shipped before it.
- `CCL/INV/0012` bills detention that the gate log supports.
- `SFC/INV/0021` dated 2026-11-25 is the original. Only the copy dated 2026-11-30 is a duplicate.

`DRL/INV/0018` shipped after the rate change and still bills the old rate. Shipment `SHP-2611-025` has not been invoiced.
