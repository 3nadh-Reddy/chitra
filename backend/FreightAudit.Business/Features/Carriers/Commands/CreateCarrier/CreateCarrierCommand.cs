using FreightAudit.Business.Messaging;

namespace FreightAudit.Business.Features.Carriers.Commands.CreateCarrier;

public sealed record CreateCarrierCommand(string Code, string Name, string? Email, string? Gstin) : ICommand<int>;
