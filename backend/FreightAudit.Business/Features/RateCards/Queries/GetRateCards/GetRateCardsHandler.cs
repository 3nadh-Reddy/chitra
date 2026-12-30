using FreightAudit.Business.Messaging;

namespace FreightAudit.Business.Features.RateCards.Queries.GetRateCards;

internal sealed class GetRateCardsHandler(IRateCardReadRepository repository)
    : IQueryHandler<GetRateCardsQuery, IReadOnlyList<RateCardRowDto>>
{
    public Task<IReadOnlyList<RateCardRowDto>> HandleAsync(GetRateCardsQuery query, CancellationToken cancellationToken)
        => repository.GetAllAsync(cancellationToken);
}
