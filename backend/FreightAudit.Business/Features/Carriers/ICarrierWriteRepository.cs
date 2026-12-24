using FreightAudit.Business.Domain;

namespace FreightAudit.Business.Features.Carriers;

public interface ICarrierWriteRepository
{
    /// <summary>Inserts the carrier and returns its id.</summary>
    /// <exception cref="Common.ConflictException">The carrier code is already in use.</exception>
    Task<int> AddAsync(Carrier carrier, CancellationToken cancellationToken);
}
