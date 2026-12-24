using Microsoft.Data.SqlClient;

namespace FreightAudit.Data;

public interface IDbConnectionFactory
{
    /// <summary>Returns an unopened connection. Dapper opens it on demand; the caller disposes it.</summary>
    SqlConnection Create();
}

internal sealed class SqlConnectionFactory(string connectionString) : IDbConnectionFactory
{
    public SqlConnection Create() => new(connectionString);
}
