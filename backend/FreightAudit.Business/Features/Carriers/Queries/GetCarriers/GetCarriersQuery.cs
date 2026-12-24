using FreightAudit.Business.Messaging;

namespace FreightAudit.Business.Features.Carriers.Queries.GetCarriers;

public sealed record GetCarriersQuery(bool IncludeInactive = false) : IQuery<IReadOnlyList<CarrierDto>>;
