using FreightAudit.Business.Domain;
using FreightAudit.Business.Messaging;

namespace FreightAudit.Business.Features.Carriers.Commands.CreateCarrier;

internal sealed class CreateCarrierHandler(ICarrierWriteRepository carriers)
    : ICommandHandler<CreateCarrierCommand, int>
{
    public Task<int> HandleAsync(CreateCarrierCommand command, CancellationToken cancellationToken)
    {
        var carrier = new Carrier
        {
            Code = command.Code.Trim().ToUpperInvariant(),
            Name = command.Name.Trim(),
            Email = Normalize(command.Email),
            Gstin = Normalize(command.Gstin)?.ToUpperInvariant(),
        };

        return carriers.AddAsync(carrier, cancellationToken);
    }

    private static string? Normalize(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}
