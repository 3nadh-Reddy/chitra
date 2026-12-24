using FreightAudit.Business.Common;
using FreightAudit.Business.Messaging;

namespace FreightAudit.Business.Features.Carriers.Queries.GetCarrierById;

internal sealed class GetCarrierByIdHandler(ICarrierReadRepository carriers)
    : IQueryHandler<GetCarrierByIdQuery, CarrierDto>
{
    public async Task<CarrierDto> HandleAsync(GetCarrierByIdQuery query, CancellationToken cancellationToken)
        => await carriers.GetByIdAsync(query.Id, cancellationToken)
           ?? throw new NotFoundException("Carrier", query.Id);
}
