using FreightAudit.Business.Features.Carriers;
using FreightAudit.Business.Features.Invoices;
using FreightAudit.Business.Features.RateCards;
using FreightAudit.Business.Features.Shipments;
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
        services.AddScoped<IRateCardReadRepository, RateCardReadRepository>();
        services.AddScoped<IShipmentReadRepository, ShipmentReadRepository>();
        services.AddScoped<IInvoiceReadRepository, InvoiceReadRepository>();
        services.AddScoped<SampleDataImporter>();

        return services;
    }
}
