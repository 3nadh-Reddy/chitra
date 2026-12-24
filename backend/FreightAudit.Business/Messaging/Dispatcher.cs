using System.Collections.Concurrent;
using Microsoft.Extensions.DependencyInjection;

namespace FreightAudit.Business.Messaging;

internal sealed class Dispatcher(IServiceProvider services) : IDispatcher
{
    private static readonly ConcurrentDictionary<Type, object> Invokers = new();

    public Task<TResult> SendAsync<TResult>(ICommand<TResult> command, CancellationToken cancellationToken = default)
        => InvokeAsync(command, cancellationToken);

    public Task<TResult> QueryAsync<TResult>(IQuery<TResult> query, CancellationToken cancellationToken = default)
        => InvokeAsync(query, cancellationToken);

    private Task<TResult> InvokeAsync<TResult>(IRequest<TResult> request, CancellationToken cancellationToken)
    {
        // The concrete request type is only known at run time, so build a typed invoker once and cache it.
        var invoker = (Invoker<TResult>)Invokers.GetOrAdd(
            request.GetType(),
            static requestType => Activator.CreateInstance(
                typeof(Invoker<,>).MakeGenericType(requestType, typeof(TResult)))!);

        return invoker.InvokeAsync(request, services, cancellationToken);
    }

    private abstract class Invoker<TResult>
    {
        public abstract Task<TResult> InvokeAsync(
            IRequest<TResult> request, IServiceProvider services, CancellationToken cancellationToken);
    }

    private sealed class Invoker<TRequest, TResult> : Invoker<TResult>
        where TRequest : IRequest<TResult>
    {
        public override Task<TResult> InvokeAsync(
            IRequest<TResult> request, IServiceProvider services, CancellationToken cancellationToken)
        {
            var typed = (TRequest)request;
            var handler = services.GetRequiredService<IRequestHandler<TRequest, TResult>>();

            Func<Task<TResult>> pipeline = () => handler.HandleAsync(typed, cancellationToken);

            foreach (var behavior in services.GetServices<IPipelineBehavior<TRequest, TResult>>().Reverse())
            {
                var next = pipeline;
                pipeline = () => behavior.HandleAsync(typed, next, cancellationToken);
            }

            return pipeline();
        }
    }
}
