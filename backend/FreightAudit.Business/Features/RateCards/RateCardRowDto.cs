namespace FreightAudit.Business.Features.RateCards;

/// <summary>One weight slab of a contract version, with that version's terms.</summary>
public sealed record RateCardRowDto(
    int SlabId, string CarrierName, string ContractNo, int Version, DateTime ValidFrom, DateTime? ValidTo,
    string Origin, string Destination, decimal MinWeightKg, decimal? MaxWeightKg, decimal RatePerKg,
    decimal FuelSurchargePct, decimal FreeDetentionHours, decimal DetentionRatePerHour, decimal LoadingCharge,
    decimal MinimumFreight);
