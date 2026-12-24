using FreightAudit.Business.Features.Carriers;
using FreightAudit.Business.Features.Carriers.Commands.CreateCarrier;
using FreightAudit.Business.Features.Carriers.Queries.GetCarrierById;
using FreightAudit.Business.Features.Carriers.Queries.GetCarriers;
using FreightAudit.Business.Messaging;
using Microsoft.AspNetCore.Mvc;

namespace FreightAudit.Api.Controllers;

[ApiController]
[Route("api/carriers")]
[Produces("application/json")]
public sealed class CarriersController(IDispatcher dispatcher) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType<IReadOnlyList<CarrierDto>>(StatusCodes.Status200OK)]
    public async Task<IActionResult> GetAll([FromQuery] bool includeInactive, CancellationToken cancellationToken)
        => Ok(await dispatcher.QueryAsync(new GetCarriersQuery(includeInactive), cancellationToken));

    [HttpGet("{id:int}")]
    [ProducesResponseType<CarrierDto>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetById(int id, CancellationToken cancellationToken)
        => Ok(await dispatcher.QueryAsync(new GetCarrierByIdQuery(id), cancellationToken));

    [HttpPost]
    [ProducesResponseType(StatusCodes.Status201Created)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Create(CreateCarrierCommand command, CancellationToken cancellationToken)
    {
        var id = await dispatcher.SendAsync(command, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id }, new { id });
    }
}
