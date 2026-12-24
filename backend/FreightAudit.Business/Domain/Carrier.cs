namespace FreightAudit.Business.Domain;

public sealed class Carrier
{
    public int Id { get; init; }
    public required string Code { get; init; }
    public required string Name { get; init; }
    public string? Email { get; init; }
    public string? Gstin { get; init; }
    public bool IsActive { get; init; } = true;
    public DateTime CreatedAtUtc { get; init; }
}
