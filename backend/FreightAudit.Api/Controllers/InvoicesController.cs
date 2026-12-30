using FreightAudit.Business.Features.Invoices;
using FreightAudit.Business.Features.Invoices.Queries.GetInvoices;
using FreightAudit.Business.Messaging;
using Microsoft.AspNetCore.Mvc;

namespace FreightAudit.Api.Controllers;

[ApiController]
[Route("api/invoices")]
[Produces("application/json")]
public sealed class InvoicesController(IDispatcher dispatcher) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType<IReadOnlyList<InvoiceLineDto>>(StatusCodes.Status200OK)]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken)
        => Ok(await dispatcher.QueryAsync(new GetInvoicesQuery(), cancellationToken));
}
