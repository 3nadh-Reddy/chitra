using FreightAudit.Business.Messaging;

namespace FreightAudit.Business.Features.Invoices.Queries.GetInvoices;

internal sealed class GetInvoicesHandler(IInvoiceReadRepository repository)
    : IQueryHandler<GetInvoicesQuery, IReadOnlyList<InvoiceLineDto>>
{
    public Task<IReadOnlyList<InvoiceLineDto>> HandleAsync(GetInvoicesQuery query, CancellationToken cancellationToken)
        => repository.GetAllAsync(cancellationToken);
}
