namespace FreightAudit.Business.Features.Carriers;

public interface ICarrierReadRepository
{
    Task<IReadOnlyList<CarrierDto>> GetAllAsync(bool includeInactive, CancellationToken cancellationToken);

    Task<CarrierDto?> GetByIdAsync(int id, CancellationToken cancellationToken);
}
