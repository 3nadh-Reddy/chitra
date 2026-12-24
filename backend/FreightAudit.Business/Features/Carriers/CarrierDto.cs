namespace FreightAudit.Business.Features.Carriers;

public sealed record CarrierDto(int Id, string Code, string Name, string? Email, string? Gstin, bool IsActive);
