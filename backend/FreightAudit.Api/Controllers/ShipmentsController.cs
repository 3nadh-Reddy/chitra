using FreightAudit.Business.Features.Shipments;
using FreightAudit.Business.Features.Shipments.Queries.GetShipments;
using FreightAudit.Business.Messaging;
using Microsoft.AspNetCore.Mvc;

namespace FreightAudit.Api.Controllers;

[ApiController]
[Route("api/shipments")]
[Produces("application/json")]
public sealed class ShipmentsController(IDispatcher dispatcher) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType<IReadOnlyList<ShipmentDto>>(StatusCodes.Status200OK)]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken)
        => Ok(await dispatcher.QueryAsync(new GetShipmentsQuery(), cancellationToken));
}
