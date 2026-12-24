using Dapper;
using FreightAudit.Business.Common;
using FreightAudit.Business.Domain;
using FreightAudit.Business.Features.Carriers;
using Microsoft.Data.SqlClient;

namespace FreightAudit.Data.Repositories;

internal sealed class CarrierWriteRepository(IDbConnectionFactory connections) : ICarrierWriteRepository
{
    private const int UniqueIndexViolation = 2601;
    private const int UniqueConstraintViolation = 2627;

    public async Task<int> AddAsync(Carrier carrier, CancellationToken cancellationToken)
    {
        const string sql = """
            INSERT INTO dbo.Carrier (Code, Name, Email, Gstin, IsActive)
            OUTPUT INSERTED.Id
            VALUES (@Code, @Name, @Email, @Gstin, @IsActive);
            """;

        await using var connection = connections.Create();
        try
        {
            return await connection.ExecuteScalarAsync<int>(
                new CommandDefinition(sql, carrier, cancellationToken: cancellationToken));
        }
        catch (SqlException exception) when (exception.Number is UniqueIndexViolation or UniqueConstraintViolation)
        {
            throw new ConflictException($"Carrier code '{carrier.Code}' already exists.");
        }
    }
}
