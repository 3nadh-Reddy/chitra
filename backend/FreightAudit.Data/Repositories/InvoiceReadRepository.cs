using Dapper;
using FreightAudit.Business.Features.Invoices;

namespace FreightAudit.Data.Repositories;

internal sealed class InvoiceReadRepository(IDbConnectionFactory connections) : IInvoiceReadRepository
{
    private const string Sql = """
        SELECT il.Id, i.Id AS InvoiceId, i.InvoiceNo, i.InvoiceDate, c.Name AS CarrierName, i.SourceType, i.Status,
               il.ShipmentReference, il.BilledWeightKg, il.RatePerKg, il.FreightAmount, il.FuelSurchargePct,
               il.FuelSurchargeAmount, il.DetentionAmount, il.LoadingAmount, il.TotalAmount
        FROM dbo.InvoiceLine il
        JOIN dbo.Invoice i ON i.Id = il.InvoiceId
        JOIN dbo.Carrier c ON c.Id = i.CarrierId
        ORDER BY i.InvoiceDate, i.InvoiceNo, il.Id
        """;

    public async Task<IReadOnlyList<InvoiceLineDto>> GetAllAsync(CancellationToken cancellationToken)
    {
        await using var connection = connections.Create();
        var rows = await connection.QueryAsync<InvoiceLineDto>(new CommandDefinition(Sql, cancellationToken: cancellationToken));

        return rows.AsList();
    }
}
