using Microsoft.AspNetCore.Mvc;
using CustomerProjectManagement.Application.Interfaces;
using CustomerProjectManagement.Application.DTOs;

namespace CustomerProjectManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class BillingTypeDefinitionController : ControllerBase
{
    private readonly IBillingTypeDefinitionService _service;
    private readonly ILogger<BillingTypeDefinitionController> _logger;

    public BillingTypeDefinitionController(
        IBillingTypeDefinitionService service,
        ILogger<BillingTypeDefinitionController> logger)
    {
        _service = service;
        _logger = logger;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<BillingTypeDefinitionDto>>> GetAll()
    {
        _logger.LogInformation("Getting all billing type definitions");
        var result = await _service.GetAllAsync();
        return Ok(result);
    }

    [HttpGet("active")]
    public async Task<ActionResult<IEnumerable<BillingTypeDefinitionDto>>> GetActive()
    {
        _logger.LogInformation("Getting active billing type definitions");
        var result = await _service.GetActiveAsync();
        return Ok(result);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<BillingTypeDefinitionDto>> GetById(int id)
    {
        _logger.LogInformation("Getting billing type definition with id {Id}", id);
        var result = await _service.GetByIdAsync(id);

        if (result == null)
        {
            _logger.LogWarning("Billing type definition with id {Id} not found", id);
            return NotFound();
        }

        return Ok(result);
    }

    [HttpPost("search")]
    public async Task<ActionResult<IEnumerable<BillingTypeDefinitionDto>>> Search(
        [FromBody] BillingTypeDefinitionFilterDto filter)
    {
        _logger.LogInformation("Searching billing type definitions with filter");
        var result = await _service.SearchAsync(filter);
        return Ok(result);
    }

    [HttpPost]
    public async Task<ActionResult<BillingTypeDefinitionDto>> Create(
        [FromBody] CreateBillingTypeDefinitionDto dto)
    {
        _logger.LogInformation("Creating new billing type definition");

        try
        {
            var result = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning("Failed to create billing type definition: {Message}", ex.Message);
            return Conflict(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating billing type definition");
            return StatusCode(500, new { message = "An error occurred while creating the billing type definition" });
        }
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<BillingTypeDefinitionDto>> Update(
        int id,
        [FromBody] UpdateBillingTypeDefinitionDto dto)
    {
        _logger.LogInformation("Updating billing type definition with id {Id}", id);

        try
        {
            var result = await _service.UpdateAsync(id, dto);
            return Ok(result);
        }
        catch (KeyNotFoundException ex)
        {
            _logger.LogWarning("Billing type definition with id {Id} not found", id);
            return NotFound(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning("Failed to update billing type definition: {Message}", ex.Message);
            return Conflict(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating billing type definition with id {Id}", id);
            return StatusCode(500, new { message = "An error occurred while updating the billing type definition" });
        }
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        _logger.LogInformation("Deleting billing type definition with id {Id}", id);

        try
        {
            await _service.DeleteAsync(id);
            return NoContent();
        }
        catch (KeyNotFoundException ex)
        {
            _logger.LogWarning("Billing type definition with id {Id} not found", id);
            return NotFound(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting billing type definition with id {Id}", id);
            return StatusCode(500, new { message = "An error occurred while deleting the billing type definition" });
        }
    }
}