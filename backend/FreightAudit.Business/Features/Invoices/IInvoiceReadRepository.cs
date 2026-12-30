namespace FreightAudit.Business.Features.Invoices;

public interface IInvoiceReadRepository
{
    Task<IReadOnlyList<InvoiceLineDto>> GetAllAsync(CancellationToken cancellationToken);
}
