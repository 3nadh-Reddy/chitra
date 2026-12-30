using ClosedXML.Excel;
using Dapper;
using Microsoft.Data.SqlClient;

namespace FreightAudit.Data;

/// <summary>
/// Loads the sample workbook (see sample-data/README.md). Rows are matched on their business keys and only
/// missing ones are inserted, so running it again changes nothing. Everything commits together or not at all.
/// </summary>
public sealed class SampleDataImporter(IDbConnectionFactory connections)
{
    private const string CarrierId = "(SELECT Id FROM dbo.Carrier WHERE Code = @CarrierCode)";
    private const string LaneId = "(SELECT Id FROM dbo.Lane WHERE Origin = @Origin AND Destination = @Destination)";
    private const string ShipmentId = "(SELECT Id FROM dbo.Shipment WHERE ShipmentNo = @ShipmentNo)";

    private const string ContractId =
        $"(SELECT Id FROM dbo.RateContract WHERE CarrierId = {CarrierId} AND ContractNo = @ContractNo AND Version = @Version)";

    /// <summary>Returns the number of rows added.</summary>
    public async Task<int> ImportAsync(string workbookPath, CancellationToken cancellationToken)
    {
        using var book = new XLWorkbook(workbookPath);
        await using var connection = connections.Create();
        await connection.OpenAsync(cancellationToken);
        await using var transaction = (SqlTransaction)await connection.BeginTransactionAsync(cancellationToken);
        var added = 0;

        async Task Load(string sheet, Func<Row, object> map, string sql)
        {
            foreach (var row in Read(book, sheet))
            {
                // SQL reports -1, not 0, when the invoice batch finds nothing to insert.
                var affected = await connection.ExecuteAsync(
                    new CommandDefinition(sql, map(row), transaction, cancellationToken: cancellationToken));
                added += Math.Max(affected, 0);
            }
        }

        await Load("Carriers", r => new { Code = r.Text("Code"), Name = r.Text("Name"), Email = r.Text("Email") }, """
            INSERT INTO dbo.Carrier (Code, Name, Email)
            SELECT @Code, @Name, @Email WHERE NOT EXISTS (SELECT 1 FROM dbo.Carrier WHERE Code = @Code)
            """);

        await Load("Lanes", r => new { Origin = r.Text("Origin"), Destination = r.Text("Destination") }, $"""
            INSERT INTO dbo.Lane (Origin, Destination)
            SELECT @Origin, @Destination WHERE NOT EXISTS {LaneId}
            """);

        await Load("Contracts", r => new
        {
            CarrierCode = r.Text("CarrierCode"), ContractNo = r.Text("ContractNo"), Version = r.Integer("Version"),
            ValidFrom = r.Date("ValidFrom"), ValidTo = r.OptionalDate("ValidTo"),
            FuelSurchargePct = r.Number("FuelSurchargePct"), FreeDetentionHours = r.Number("FreeDetentionHours"),
            DetentionRatePerHour = r.Number("DetentionRatePerHour"), LoadingCharge = r.Number("LoadingCharge"),
            MinimumFreight = r.Number("MinimumFreight"),
        }, $"""
            INSERT INTO dbo.RateContract (CarrierId, ContractNo, Version, ValidFrom, ValidTo, FuelSurchargePct,
                FreeDetentionHours, DetentionRatePerHour, LoadingCharge, MinimumFreight)
            SELECT {CarrierId}, @ContractNo, @Version, @ValidFrom, @ValidTo, @FuelSurchargePct,
                @FreeDetentionHours, @DetentionRatePerHour, @LoadingCharge, @MinimumFreight
            WHERE NOT EXISTS {ContractId}
            """);

        await Load("RateSlabs", r => new
        {
            CarrierCode = r.Text("CarrierCode"), ContractNo = r.Text("ContractNo"), Version = r.Integer("Version"),
            Origin = r.Text("Origin"), Destination = r.Text("Destination"), MinWeightKg = r.Number("MinWeightKg"),
            MaxWeightKg = r.OptionalNumber("MaxWeightKg"), RatePerKg = r.Number("RatePerKg"),
        }, $"""
            INSERT INTO dbo.RateSlab (RateContractId, LaneId, MinWeightKg, MaxWeightKg, RatePerKg)
            SELECT {ContractId}, {LaneId}, @MinWeightKg, @MaxWeightKg, @RatePerKg
            WHERE NOT EXISTS (SELECT 1 FROM dbo.RateSlab
                WHERE RateContractId = {ContractId} AND LaneId = {LaneId} AND MinWeightKg = @MinWeightKg)
            """);

        await Load("Shipments", r => new
        {
            ShipmentNo = r.Text("ShipmentNo"), CarrierCode = r.Text("CarrierCode"), Origin = r.Text("Origin"),
            Destination = r.Text("Destination"), ShipmentDate = r.Date("ShipmentDate"),
            BookedWeightKg = r.Number("BookedWeightKg"), PackagesDispatched = r.Integer("PackagesDispatched"),
        }, $"""
            INSERT INTO dbo.Shipment (ShipmentNo, CarrierId, LaneId, ShipmentDate, BookedWeightKg, PackagesDispatched)
            SELECT @ShipmentNo, {CarrierId}, {LaneId}, @ShipmentDate, @BookedWeightKg, @PackagesDispatched
            WHERE NOT EXISTS {ShipmentId}
            """);

        await Load("Weighbridge", r => new
        {
            ShipmentNo = r.Text("ShipmentNo"), TicketNo = r.Text("TicketNo"), GrossKg = r.Number("GrossKg"),
            TareKg = r.Number("TareKg"), WeighedAt = r.Date("WeighedAt"),
        }, $"""
            INSERT INTO dbo.WeighbridgeRecord (ShipmentId, TicketNo, GrossKg, TareKg, WeighedAt)
            SELECT {ShipmentId}, @TicketNo, @GrossKg, @TareKg, @WeighedAt
            WHERE NOT EXISTS (SELECT 1 FROM dbo.WeighbridgeRecord WHERE ShipmentId = {ShipmentId} AND TicketNo = @TicketNo)
            """);

        await Load("ProofOfDelivery", r => new
        {
            ShipmentNo = r.Text("ShipmentNo"), DeliveredAt = r.Date("DeliveredAt"),
            PackagesDelivered = r.Integer("PackagesDelivered"), Remarks = r.OptionalText("Remarks"),
        }, $"""
            INSERT INTO dbo.ProofOfDelivery (ShipmentId, DeliveredAt, PackagesDelivered, Remarks)
            SELECT {ShipmentId}, @DeliveredAt, @PackagesDelivered, @Remarks
            WHERE NOT EXISTS (SELECT 1 FROM dbo.ProofOfDelivery WHERE ShipmentId = {ShipmentId} AND DeliveredAt = @DeliveredAt)
            """);

        await Load("GateLogs", r => new
        {
            ShipmentNo = r.Text("ShipmentNo"), GateType = r.Text("GateType"), InAt = r.Date("InAt"),
            OutAt = r.OptionalDate("OutAt"),
        }, $"""
            INSERT INTO dbo.GateLog (ShipmentId, GateType, InAt, OutAt)
            SELECT {ShipmentId}, @GateType, @InAt, @OutAt
            WHERE NOT EXISTS (SELECT 1 FROM dbo.GateLog
                WHERE ShipmentId = {ShipmentId} AND GateType = @GateType AND InAt = @InAt)
            """);

        // One line per invoice. A resubmitted invoice keeps its number but has a later date, so both are stored.
        await Load("Invoices", r => new
        {
            CarrierCode = r.Text("CarrierCode"), InvoiceNo = r.Text("InvoiceNo"), InvoiceDate = r.Date("InvoiceDate"),
            SourceType = r.Text("SourceType"), ShipmentNo = r.Text("ShipmentReference"),
            BilledWeightKg = r.Number("BilledWeightKg"), RatePerKg = r.Number("RatePerKg"),
            FreightAmount = r.Number("FreightAmount"), FuelSurchargePct = r.Number("FuelSurchargePct"),
            FuelSurchargeAmount = r.Number("FuelSurchargeAmount"), DetentionHours = r.Number("DetentionHours"),
            DetentionAmount = r.Number("DetentionAmount"), LoadingAmount = r.Number("LoadingAmount"),
            TotalAmount = r.Number("TotalAmount"),
        }, $"""
            IF NOT EXISTS (SELECT 1 FROM dbo.Invoice
                WHERE CarrierId = {CarrierId} AND InvoiceNo = @InvoiceNo AND InvoiceDate = @InvoiceDate)
            BEGIN
                INSERT INTO dbo.Invoice (CarrierId, InvoiceNo, InvoiceDate, SourceType, Status, TotalAmount)
                VALUES ({CarrierId}, @InvoiceNo, @InvoiceDate, @SourceType, N'Extracted', @TotalAmount);

                INSERT INTO dbo.InvoiceLine (InvoiceId, ShipmentId, ShipmentReference, BilledWeightKg, RatePerKg,
                    FreightAmount, FuelSurchargePct, FuelSurchargeAmount, DetentionHours, DetentionAmount,
                    LoadingAmount, TotalAmount)
                VALUES (SCOPE_IDENTITY(), {ShipmentId}, @ShipmentNo, @BilledWeightKg, @RatePerKg,
                    @FreightAmount, @FuelSurchargePct, @FuelSurchargeAmount, @DetentionHours, @DetentionAmount,
                    @LoadingAmount, @TotalAmount);
            END
            """);

        await transaction.CommitAsync(cancellationToken);
        return added;
    }

    private static IEnumerable<Row> Read(XLWorkbook book, string name)
    {
        var sheet = book.Worksheet(name);
        var columns = sheet.FirstRowUsed()!.CellsUsed()
            .ToDictionary(cell => cell.GetString(), cell => cell.Address.ColumnNumber);

        return sheet.RowsUsed().Skip(1).Select(row => new Row(row, columns));
    }

    private sealed class Row(IXLRow row, IReadOnlyDictionary<string, int> columns)
    {
        private IXLCell Cell(string column) => row.Cell(columns[column]);

        public string Text(string column) => OptionalText(column)
            ?? throw new InvalidDataException($"{row.Worksheet.Name} row {row.RowNumber()}: {column} is empty.");

        public string? OptionalText(string column) => Cell(column).IsEmpty() ? null : Cell(column).GetString().Trim();

        public decimal Number(string column) => Cell(column).GetValue<decimal>();

        public decimal? OptionalNumber(string column) => Cell(column).IsEmpty() ? null : Number(column);

        public int Integer(string column) => Cell(column).GetValue<int>();

        public DateTime Date(string column) => Cell(column).GetDateTime();

        public DateTime? OptionalDate(string column) => Cell(column).IsEmpty() ? null : Date(column);
    }
}
