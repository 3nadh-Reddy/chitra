using FreightAudit.Business.Features.RateCards;
using FreightAudit.Business.Features.RateCards.Queries.GetRateCards;
using FreightAudit.Business.Messaging;
using Microsoft.AspNetCore.Mvc;

namespace FreightAudit.Api.Controllers;

[ApiController]
[Route("api/rate-cards")]
[Produces("application/json")]
public sealed class RateCardsController(IDispatcher dispatcher) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType<IReadOnlyList<RateCardRowDto>>(StatusCodes.Status200OK)]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken)
        => Ok(await dispatcher.QueryAsync(new GetRateCardsQuery(), cancellationToken));
}
