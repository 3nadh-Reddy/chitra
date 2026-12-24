using System.Diagnostics;
using Microsoft.Extensions.Logging;

namespace FreightAudit.Business.Messaging.Behaviors;

internal sealed class LoggingBehavior<TRequest, TResult>(ILogger<LoggingBehavior<TRequest, TResult>> logger)
    : IPipelineBehavior<TRequest, TResult>
    where TRequest : IRequest<TResult>
{
    public async Task<TResult> HandleAsync(
        TRequest request, Func<Task<TResult>> next, CancellationToken cancellationToken)
    {
        // Only the request name is logged; payloads may contain commercial data.
        var name = typeof(TRequest).Name;
        var started = Stopwatch.GetTimestamp();

        logger.LogInformation("Handling {RequestName}", name);
        var result = await next();
        logger.LogInformation("Handled {RequestName} in {ElapsedMs:0.0} ms",
            name, Stopwatch.GetElapsedTime(started).TotalMilliseconds);

        return result;
    }
}
