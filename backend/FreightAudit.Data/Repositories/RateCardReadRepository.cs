using Dapper;
using FreightAudit.Business.Features.RateCards;

namespace FreightAudit.Data.Repositories;

internal sealed class RateCardReadRepository(IDbConnectionFactory connections) : IRateCardReadRepository
{
    private const string Sql = """
        SELECT s.Id AS SlabId, c.Name AS CarrierName, r.ContractNo, r.Version, r.ValidFrom, r.ValidTo,
               l.Origin, l.Destination, s.MinWeightKg, s.MaxWeightKg, s.RatePerKg,
               r.FuelSurchargePct, r.FreeDetentionHours, r.DetentionRatePerHour, r.LoadingCharge, r.MinimumFreight
        FROM dbo.RateSlab s
        JOIN dbo.RateContract r ON r.Id = s.RateContractId
        JOIN dbo.Carrier c ON c.Id = r.CarrierId
        JOIN dbo.Lane l ON l.Id = s.LaneId
        ORDER BY c.Name, r.ContractNo, r.Version, l.Origin, l.Destination, s.MinWeightKg
        """;

    public async Task<IReadOnlyList<RateCardRowDto>> GetAllAsync(CancellationToken cancellationToken)
    {
        await using var connection = connections.Create();
        var rows = await connection.QueryAsync<RateCardRowDto>(new CommandDefinition(Sql, cancellationToken: cancellationToken));

        return rows.AsList();
    }
}
