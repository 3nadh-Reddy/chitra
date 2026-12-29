namespace FreightAudit.Business.Features.Shipments;

/// <summary>A shipment with its evidence. Nulls mean the record is missing.</summary>
public sealed record ShipmentDto(
    int Id, string ShipmentNo, string CarrierName, string Origin, string Destination, DateTime ShipmentDate,
    decimal BookedWeightKg, decimal? WeighbridgeNetKg, int PackagesDispatched, int? PackagesDelivered,
    decimal? DestinationGateHours);
