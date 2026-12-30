using FreightAudit.Business.Messaging;

namespace FreightAudit.Business.Features.Shipments.Queries.GetShipments;

public sealed record GetShipmentsQuery : IQuery<IReadOnlyList<ShipmentDto>>;
