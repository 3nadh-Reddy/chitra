using FluentValidation;
using FreightAudit.Business.Jobs;
using FreightAudit.Business.Messaging;
using FreightAudit.Business.Messaging.Behaviors;
using Microsoft.Extensions.DependencyInjection;

namespace FreightAudit.Business;

public static class DependencyInjection
{
    public static IServiceCollection AddBusiness(this IServiceCollection services)
    {
        var assembly = typeof(DependencyInjection).Assembly;

        services.AddScoped<IDispatcher, Dispatcher>();
        services.AddScoped(typeof(IPipelineBehavior<,>), typeof(LoggingBehavior<,>));
        services.AddScoped(typeof(IPipelineBehavior<,>), typeof(ValidationBehavior<,>));
        services.AddValidatorsFromAssembly(assembly, includeInternalTypes: true);
        services.AddHandlersFromAssembly(assembly);
        services.AddScoped<HeartbeatJob>();

        return services;
    }

    private static void AddHandlersFromAssembly(this IServiceCollection services, System.Reflection.Assembly assembly)
    {
        var registrations =
            from type in assembly.GetTypes()
            where type is { IsClass: true, IsAbstract: false }
            from contract in type.GetInterfaces()
            where contract.IsGenericType && contract.GetGenericTypeDefinition() == typeof(IRequestHandler<,>)
            select (contract, type);

        foreach (var (contract, implementation) in registrations)
        {
            services.AddScoped(contract, implementation);
        }
    }
}
