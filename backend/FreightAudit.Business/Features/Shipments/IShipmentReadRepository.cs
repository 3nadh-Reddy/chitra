namespace FreightAudit.Business.Features.Shipments;

public interface IShipmentReadRepository
{
    Task<IReadOnlyList<ShipmentDto>> GetAllAsync(CancellationToken cancellationToken);
}
