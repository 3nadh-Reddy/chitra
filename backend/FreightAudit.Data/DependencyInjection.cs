using FreightAudit.Business.Features.Carriers;
using FreightAudit.Data.Repositories;
using Microsoft.Extensions.DependencyInjection;

namespace FreightAudit.Data;

public static class DependencyInjection
{
    public static IServiceCollection AddData(this IServiceCollection services, string connectionString)
    {
        services.AddSingleton<IDbConnectionFactory>(new SqlConnectionFactory(connectionString));
        services.AddScoped<ICarrierReadRepository, CarrierReadRepository>();
        services.AddScoped<ICarrierWriteRepository, CarrierWriteRepository>();

        return services;
    }
}
