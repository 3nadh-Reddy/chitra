using Microsoft.Extensions.Logging;

namespace FreightAudit.Business.Jobs;

/// <summary>Placeholder recurring job that proves background processing is wired up.</summary>
public sealed class HeartbeatJob(ILogger<HeartbeatJob> logger)
{
    public Task RunAsync()
    {
        logger.LogInformation("Heartbeat at {UtcNow:O}", DateTime.UtcNow);
        return Task.CompletedTask;
    }
}
