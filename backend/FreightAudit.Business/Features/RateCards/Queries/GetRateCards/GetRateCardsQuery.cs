using FreightAudit.Business.Messaging;

namespace FreightAudit.Business.Features.RateCards.Queries.GetRateCards;

public sealed record GetRateCardsQuery : IQuery<IReadOnlyList<RateCardRowDto>>;
