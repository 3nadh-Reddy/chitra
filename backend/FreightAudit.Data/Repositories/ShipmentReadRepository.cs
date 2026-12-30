using Dapper;
using FreightAudit.Business.Features.Shipments;

namespace FreightAudit.Data.Repositories;

internal sealed class ShipmentReadRepository(IDbConnectionFactory connections) : IShipmentReadRepository
{
    private const string Sql = """
        SELECT s.Id, s.ShipmentNo, c.Name AS CarrierName, l.Origin, l.Destination, s.ShipmentDate, s.BookedWeightKg,
               w.NetKg AS WeighbridgeNetKg, s.PackagesDispatched, p.PackagesDelivered,
               g.Hours AS DestinationGateHours
        FROM dbo.Shipment s
        JOIN dbo.Carrier c ON c.Id = s.CarrierId
        JOIN dbo.Lane l ON l.Id = s.LaneId
        OUTER APPLY (SELECT TOP (1) NetKg FROM dbo.WeighbridgeRecord
                     WHERE ShipmentId = s.Id ORDER BY WeighedAt DESC) w
        OUTER APPLY (SELECT TOP (1) PackagesDelivered FROM dbo.ProofOfDelivery
                     WHERE ShipmentId = s.Id ORDER BY DeliveredAt DESC) p
        OUTER APPLY (SELECT CAST(SUM(DATEDIFF(MINUTE, InAt, OutAt)) / 60.0 AS DECIMAL(9,2)) AS Hours
                     FROM dbo.GateLog WHERE ShipmentId = s.Id AND GateType = N'Destination') g
        ORDER BY s.ShipmentNo
        """;

    public async Task<IReadOnlyList<ShipmentDto>> GetAllAsync(CancellationToken cancellationToken)
    {
        await using var connection = connections.Create();
        var rows = await connection.QueryAsync<ShipmentDto>(new CommandDefinition(Sql, cancellationToken: cancellationToken));

        return rows.AsList();
    }
}
