using FreightAudit.Business.Messaging;

namespace FreightAudit.Business.Features.Carriers.Queries.GetCarriers;

internal sealed class GetCarriersHandler(ICarrierReadRepository carriers)
    : IQueryHandler<GetCarriersQuery, IReadOnlyList<CarrierDto>>
{
    public Task<IReadOnlyList<CarrierDto>> HandleAsync(GetCarriersQuery query, CancellationToken cancellationToken)
        => carriers.GetAllAsync(query.IncludeInactive, cancellationToken);
}
