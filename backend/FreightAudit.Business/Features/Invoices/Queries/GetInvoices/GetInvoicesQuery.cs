using FreightAudit.Business.Messaging;

namespace FreightAudit.Business.Features.Invoices.Queries.GetInvoices;

public sealed record GetInvoicesQuery : IQuery<IReadOnlyList<InvoiceLineDto>>;
