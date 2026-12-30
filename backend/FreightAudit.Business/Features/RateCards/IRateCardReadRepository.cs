namespace FreightAudit.Business.Features.RateCards;

public interface IRateCardReadRepository
{
    Task<IReadOnlyList<RateCardRowDto>> GetAllAsync(CancellationToken cancellationToken);
}
