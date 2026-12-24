using FluentValidation;

namespace FreightAudit.Business.Features.Carriers.Commands.CreateCarrier;

internal sealed class CreateCarrierValidator : AbstractValidator<CreateCarrierCommand>
{
    public CreateCarrierValidator()
    {
        RuleFor(x => x.Code).NotEmpty().MaximumLength(20);
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Email).EmailAddress().MaximumLength(254).When(x => !string.IsNullOrWhiteSpace(x.Email));
        RuleFor(x => x.Gstin).Length(15).When(x => !string.IsNullOrWhiteSpace(x.Gstin));
    }
}
