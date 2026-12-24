using FreightAudit.Business.Messaging;

namespace FreightAudit.Business.Features.Carriers.Queries.GetCarrierById;

public sealed record GetCarrierByIdQuery(int Id) : IQuery<CarrierDto>;
