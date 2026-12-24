using DbUp;
using Microsoft.Extensions.Logging;

namespace FreightAudit.Data;

public static class DatabaseMigrator
{
    /// <summary>Creates the database if needed and applies any embedded scripts not yet journaled.</summary>
    public static void Migrate(string connectionString, ILoggerFactory loggerFactory)
    {
        EnsureDatabase.For.SqlDatabase(connectionString);

        var result = DeployChanges.To
            .SqlDatabase(connectionString)
            .WithScriptsEmbeddedInAssembly(typeof(DatabaseMigrator).Assembly)
            .WithTransactionPerScript()
            .LogTo(loggerFactory)
            .Build()
            .PerformUpgrade();

        if (!result.Successful)
        {
            throw new InvalidOperationException("Database migration failed.", result.Error);
        }
    }
}
