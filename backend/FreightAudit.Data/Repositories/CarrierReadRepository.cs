using Dapper;
using FreightAudit.Business.Features.Carriers;

namespace FreightAudit.Data.Repositories;

internal sealed class CarrierReadRepository(IDbConnectionFactory connections) : ICarrierReadRepository
{
    private const string SelectColumns = "SELECT Id, Code, Name, Email, Gstin, IsActive FROM dbo.Carrier";

    public async Task<IReadOnlyList<CarrierDto>> GetAllAsync(bool includeInactive, CancellationToken cancellationToken)
    {
        await using var connection = connections.Create();
        var rows = await connection.QueryAsync<CarrierDto>(new CommandDefinition(
            $"{SelectColumns} WHERE @includeInactive = 1 OR IsActive = 1 ORDER BY Name",
            new { includeInactive },
            cancellationToken: cancellationToken));

        return rows.AsList();
    }

    public async Task<CarrierDto?> GetByIdAsync(int id, CancellationToken cancellationToken)
    {
        await using var connection = connections.Create();
        return await connection.QuerySingleOrDefaultAsync<CarrierDto>(new CommandDefinition(
            $"{SelectColumns} WHERE Id = @id",
            new { id },
            cancellationToken: cancellationToken));
    }
}
