using Microsoft.AspNetCore.Mvc;
using CustomerProjectManagement.Application.DTOs;
using CustomerProjectManagement.Application.Interfaces;

namespace CustomerProjectManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MonthlyChargeController : ControllerBase
{
    private readonly IMonthlyChargeService _monthlyChargeService;
    private readonly ILogger<MonthlyChargeController> _logger;

    public MonthlyChargeController(
        IMonthlyChargeService monthlyChargeService,
        ILogger<MonthlyChargeController> logger)
    {
        _monthlyChargeService = monthlyChargeService;
        _logger = logger;
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<MonthlyChargeDto>> GetById(int id)
    {
        try
        {
            var monthlyCharge = await _monthlyChargeService.GetByIdAsync(id);
            if (monthlyCharge == null)
            {
                return NotFound($"Monthly charge with ID {id} not found.");
            }
            return Ok(monthlyCharge);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting monthly charge with ID {Id}", id);
            return StatusCode(500, "An error occurred while retrieving the monthly charge.");
        }
    }

    [HttpGet("project/{projectId}")]
    public async Task<ActionResult<List<MonthlyChargeDto>>> GetByProjectId(int projectId)
    {
        try
        {
            var charges = await _monthlyChargeService.GetByProjectIdAsync(projectId);
            return Ok(charges);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting monthly charges for project {ProjectId}", projectId);
            return StatusCode(500, "An error occurred while retrieving monthly charges.");
        }
    }

    [HttpGet("project/{projectId}/active")]
    public async Task<ActionResult<List<MonthlyChargeDto>>> GetActiveByProjectId(int projectId)
    {
        try
        {
            var charges = await _monthlyChargeService.GetActiveChargesByProjectIdAsync(projectId);
            return Ok(charges);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting active monthly charges for project {ProjectId}", projectId);
            return StatusCode(500, "An error occurred while retrieving active monthly charges.");
        }
    }

    [HttpGet("project/{projectId}/summary")]
    public async Task<ActionResult<MonthlyChargeSummaryDto>> GetProjectSummary(int projectId)
    {
        try
        {
            var summary = await _monthlyChargeService.GetProjectSummaryAsync(projectId);
            return Ok(summary);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting monthly charges summary for project {ProjectId}", projectId);
            return StatusCode(500, "An error occurred while retrieving the summary.");
        }
    }

    [HttpPost]
    public async Task<ActionResult<MonthlyChargeDto>> Create([FromBody] CreateMonthlyChargeDto dto)
    {
        try
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var created = await _monthlyChargeService.CreateAsync(dto);
            return CreatedAtAction(
                nameof(GetById),
                new { id = created.Id },
                created);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating monthly charge");
            return StatusCode(500, "An error occurred while creating the monthly charge.");
        }
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<MonthlyChargeDto>> Update(int id, [FromBody] UpdateMonthlyChargeDto dto)
    {
        try
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var updated = await _monthlyChargeService.UpdateAsync(id, dto);
            if (updated == null)
            {
                return NotFound($"Monthly charge with ID {id} not found.");
            }

            return Ok(updated);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating monthly charge with ID {Id}", id);
            return StatusCode(500, "An error occurred while updating the monthly charge.");
        }
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(int id)
    {
        try
        {
            var deleted = await _monthlyChargeService.DeleteAsync(id);
            if (!deleted)
            {
                return NotFound($"Monthly charge with ID {id} not found.");
            }

            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting monthly charge with ID {Id}", id);
            return StatusCode(500, "An error occurred while deleting the monthly charge.");
        }
    }

    [HttpPost("{id}/deactivate")]
    public async Task<ActionResult> Deactivate(int id)
    {
        try
        {
            var deactivated = await _monthlyChargeService.DeactivateChargeAsync(id);
            if (!deactivated)
            {
                return NotFound($"Monthly charge with ID {id} not found.");
            }

            return Ok(new { message = "Monthly charge deactivated successfully." });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deactivating monthly charge with ID {Id}", id);
            return StatusCode(500, "An error occurred while deactivating the monthly charge.");
        }
    }

    [HttpPost("update-expired")]
    public async Task<ActionResult> UpdateExpiredCharges()
    {
        try
        {
            await _monthlyChargeService.UpdateExpiredChargesAsync();
            return Ok(new { message = "Expired charges updated successfully." });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating expired monthly charges");
            return StatusCode(500, "An error occurred while updating expired charges.");
        }
    }
}