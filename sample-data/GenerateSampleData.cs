// Writes freight-sample.xlsx. All companies and figures are fictional.
// Run from the repository root:  dotnet run sample-data/GenerateSampleData.cs
// expected-findings.csv is maintained by hand: it is the independent answer key for the audit rules.
#:package ClosedXML@0.105.0
#:property PublishAot=false

using ClosedXML.Excel;

var output = args.Length > 0 ? args[0] : Path.Combine("sample-data", "freight-sample.xlsx");
using var book = new XLWorkbook();

const string Blr = "Bengaluru", Maa = "Chennai", Hyd = "Hyderabad";

Sheet("Carriers", ["Code", "Name", "Email"],
[
    ["DRL", "Deccan Roadlines (sample)", "billing@deccan-roadlines.example.com"],
    ["SFC", "Sahyadri Freight Co (sample)", "accounts@sahyadri-freight.example.com"],
    ["CCL", "Coromandel Cargo Lines (sample)", "invoices@coromandel-cargo.example.com"],
]);

Sheet("Lanes", ["Origin", "Destination"], [[Hyd, Blr], [Hyd, Maa]]);

// Contract versions. DRL renegotiates mid-November, which the audit must respect by shipment date.
var contracts = new (string Carrier, string No, int Version, DateTime From, DateTime? To, decimal Fuel, decimal FreeHours,
    decimal DetentionRate, decimal Loading, decimal Minimum, decimal[] BlrRates, decimal[] MaaRates)[]
{
    ("DRL", "DRL-2026", 1, new(2026, 1, 1), new(2026, 11, 15), 15, 4, 250, 800, 1000, [12, 11, 10], [13, 12, 11]),
    ("DRL", "DRL-2026", 2, new(2026, 11, 16), null, 15, 4, 250, 800, 1000, [11, 10, 9], [12, 11, 10]),
    ("SFC", "SFC-2026", 1, new(2026, 1, 1), new(2026, 6, 30), 20, 3, 300, 900, 1200, [12.5m, 11.5m, 10.5m], [13.5m, 12.5m, 11.5m]),
    ("SFC", "SFC-2026", 2, new(2026, 7, 1), null, 18, 3, 300, 900, 1200, [13, 12, 11], [14, 13, 12]),
    ("CCL", "CCL-2026", 1, new(2026, 1, 1), null, 12, 5, 200, 700, 900, [11.5m, 10.5m, 9.5m], [12.5m, 11.5m, 10.5m]),
};

Sheet("Contracts",
    ["CarrierCode", "ContractNo", "Version", "ValidFrom", "ValidTo", "FuelSurchargePct", "FreeDetentionHours",
     "DetentionRatePerHour", "LoadingCharge", "MinimumFreight"],
    contracts.Select(c => new object?[]
        { c.Carrier, c.No, c.Version, c.From, c.To, c.Fuel, c.FreeHours, c.DetentionRate, c.Loading, c.Minimum }));

// Weight slabs: over Min, up to and including Max.
(decimal Min, decimal? Max)[] slabs = [(0, 1000), (1000, 3000), (3000, null)];
Sheet("RateSlabs", ["CarrierCode", "ContractNo", "Version", "Origin", "Destination", "MinWeightKg", "MaxWeightKg", "RatePerKg"],
    from c in contracts
    from lane in new[] { (To: Blr, Rates: c.BlrRates), (To: Maa, Rates: c.MaaRates) }
    from i in Enumerable.Range(0, slabs.Length)
    select new object?[] { c.Carrier, c.No, c.Version, Hyd, lane.To, slabs[i].Min, slabs[i].Max, lane.Rates[i] });

// Shipment, carrier, destination, day of November, weighbridge kg, packages delivered of 100, hours at destination gate.
var shipments = new (int No, string Carrier, string To, int Day, decimal Kg, int Delivered, int Dwell)[]
{
    (1, "DRL", Blr, 2, 800, 100, 2),    (2, "SFC", Blr, 2, 1500, 100, 2),   (3, "CCL", Blr, 3, 2200, 100, 3),
    (4, "DRL", Maa, 3, 2500, 100, 2),   (5, "SFC", Maa, 4, 900, 100, 2),    (6, "CCL", Maa, 5, 3500, 100, 3),
    (7, "DRL", Blr, 6, 3200, 100, 3),   (8, "SFC", Blr, 6, 600, 100, 2),    (9, "CCL", Blr, 9, 950, 100, 2),
    (10, "DRL", Maa, 10, 700, 90, 2),   (11, "SFC", Maa, 10, 2000, 100, 9), (12, "CCL", Maa, 11, 1200, 100, 8),
    (13, "DRL", Blr, 12, 1800, 100, 2), (14, "SFC", Blr, 13, 3100, 100, 2), (15, "CCL", Blr, 13, 500, 100, 2),
    (16, "DRL", Maa, 13, 1400, 100, 3), (17, "SFC", Maa, 17, 1100, 100, 2), (18, "DRL", Blr, 18, 2600, 100, 2),
    (19, "CCL", Maa, 19, 800, 100, 2),  (20, "DRL", Maa, 20, 950, 100, 3),  (21, "SFC", Blr, 20, 2400, 100, 2),
    (22, "CCL", Blr, 23, 1600, 100, 2), (23, "DRL", Blr, 24, 4000, 100, 3), (24, "SFC", Maa, 25, 1300, 100, 2),
    (25, "CCL", Maa, 27, 2100, 100, 2),
};

static string ShipmentNo(int no) => $"SHP-2611-{no:000}";
static DateTime Date(int day) => new(2026, 11, day);

Sheet("Shipments", ["ShipmentNo", "CarrierCode", "Origin", "Destination", "ShipmentDate", "BookedWeightKg", "PackagesDispatched"],
    shipments.Select(s => new object?[] { ShipmentNo(s.No), s.Carrier, Hyd, s.To, Date(s.Day), s.Kg, 100 }));

Sheet("Weighbridge", ["ShipmentNo", "TicketNo", "GrossKg", "TareKg", "WeighedAt"],
    shipments.Select(s => new object?[] { ShipmentNo(s.No), $"WB-{s.No:0000}", 5000 + s.Kg, 5000, Date(s.Day).AddHours(9) }));

Sheet("ProofOfDelivery", ["ShipmentNo", "DeliveredAt", "PackagesDelivered", "Remarks"],
    shipments.Select(s => new object?[]
    {
        ShipmentNo(s.No), Date(s.Day).AddDays(1).AddHours(9 + s.Dwell), s.Delivered,
        s.Delivered < 100 ? $"{100 - s.Delivered} packages short at unloading" : null,
    }));

Sheet("GateLogs", ["ShipmentNo", "GateType", "InAt", "OutAt"],
    shipments.SelectMany(s => new[]
    {
        new object?[] { ShipmentNo(s.No), "Origin", Date(s.Day).AddHours(8), Date(s.Day).AddHours(10) },
        new object?[] { ShipmentNo(s.No), "Destination", Date(s.Day).AddDays(1).AddHours(9), Date(s.Day).AddDays(1).AddHours(9 + s.Dwell) },
    }));

// What each carrier billed: shipment, billed kg, rate, fuel %, detention hours, detention amount, loading.
var billed = new (int No, decimal Kg, decimal Rate, decimal Fuel, decimal Hours, decimal Detention, decimal Loading)[]
{
    (1, 800, 12, 15, 0, 0, 800),     (2, 1500, 12, 18, 0, 0, 900),      (3, 2200, 10.5m, 12, 0, 0, 700),
    (4, 2750, 12, 15, 0, 0, 800),    (5, 900, 14, 18, 0, 0, 900),       (6, 3500, 10.5m, 16, 0, 0, 700),
    (7, 3200, 10, 15, 0, 0, 800),    (8, 605, 13, 18, 0, 0, 900),       (9, 950, 11.5m, 12, 0, 0, 700),
    (10, 700, 13, 15, 0, 0, 800),    (11, 2000, 13, 18, 10, 3000, 900), (12, 1200, 11.5m, 12, 3, 600, 700),
    (13, 2000, 12.5m, 15, 0, 0, 800), (14, 3100, 11, 18, 0, 0, 900),    (15, 500, 11.5m, 12, 0, 0, 1400),
    (16, 1400, 12, 15, 0, 0, 800),   (17, 1100, 13, 18, 0, 0, 900),     (18, 2600, 11, 15, 0, 0, 800),
    (19, 800, 12.5m, 12, 0, 0, 700), (20, 950, 12, 15, 0, 0, 800),      (21, 2400, 12, 18, 0, 0, 900),
    (22, 1600, 10.5m, 12, 0, 0, 700), (23, 4000, 9, 15, 0, 0, 800),     (24, 1300, 13, 18, 0, 0, 900),
};

string[] sources = ["Pdf", "Email", "Portal"];
object?[] InvoiceRow(int shipmentNo, DateTime invoiceDate)
{
    var b = billed.Single(x => x.No == shipmentNo);
    var s = shipments.Single(x => x.No == shipmentNo);
    var freight = Math.Round(b.Kg * b.Rate, 2);
    var fuel = Math.Round(freight * b.Fuel / 100, 2);

    return
    [
        s.Carrier, $"{s.Carrier}/INV/{b.No:0000}", invoiceDate, sources[b.No % sources.Length], ShipmentNo(b.No),
        b.Kg, b.Rate, freight, b.Fuel, fuel, b.Hours, b.Detention, b.Loading, freight + fuel + b.Detention + b.Loading,
    ];
}

// The last row is shipment 21 billed a second time under the same invoice number.
Sheet("Invoices",
    ["CarrierCode", "InvoiceNo", "InvoiceDate", "SourceType", "ShipmentReference", "BilledWeightKg", "RatePerKg", "FreightAmount",
     "FuelSurchargePct", "FuelSurchargeAmount", "DetentionHours", "DetentionAmount", "LoadingAmount", "TotalAmount"],
    billed.Select(b => InvoiceRow(b.No, Date(shipments.Single(s => s.No == b.No).Day).AddDays(5)))
        .Append(InvoiceRow(21, new DateTime(2026, 11, 30))));

book.SaveAs(output);
Console.WriteLine($"Wrote {output}: {shipments.Length} shipments, {billed.Length + 1} invoices.");

void Sheet(string name, string[] headers, IEnumerable<object?[]> rows)
{
    var sheet = book.Worksheets.Add(name);
    for (var column = 0; column < headers.Length; column++)
    {
        sheet.Cell(1, column + 1).Value = headers[column];
    }

    var row = 2;
    foreach (var values in rows)
    {
        for (var column = 0; column < values.Length; column++)
        {
            var cell = sheet.Cell(row, column + 1);
            cell.Value = XLCellValue.FromObject(values[column]);
            if (values[column] is DateTime date)
            {
                cell.Style.DateFormat.Format = date.TimeOfDay == TimeSpan.Zero ? "yyyy-mm-dd" : "yyyy-mm-dd hh:mm";
            }
        }

        row++;
    }

    sheet.Row(1).Style.Font.Bold = true;
    sheet.SheetView.FreezeRows(1);
    sheet.Columns().AdjustToContents();
}
