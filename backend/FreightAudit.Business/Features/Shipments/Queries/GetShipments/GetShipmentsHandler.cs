using FreightAudit.Business.Messaging;

namespace FreightAudit.Business.Features.Shipments.Queries.GetShipments;

internal sealed class GetShipmentsHandler(IShipmentReadRepository repository)
    : IQueryHandler<GetShipmentsQuery, IReadOnlyList<ShipmentDto>>
{
    public Task<IReadOnlyList<ShipmentDto>> HandleAsync(GetShipmentsQuery query, CancellationToken cancellationToken)
        => repository.GetAllAsync(cancellationToken);
}
