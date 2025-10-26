using Microsoft.AspNetCore.Mvc;
using CustomerProjectManagement.Application.Interfaces;
using CustomerProjectManagement.Application.DTOs;

namespace CustomerProjectManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProjectController : ControllerBase
{
    private readonly IProjectService _projectService;
    private readonly IPaymentService _paymentService;
    private readonly ILogger<ProjectController> _logger;

    public ProjectController(IProjectService projectService, IPaymentService paymentService, ILogger<ProjectController> logger)
    {
        _projectService = projectService;
        _paymentService = paymentService;
        _logger = logger;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<ProjectDto>>> GetAll()
    {
        _logger.LogInformation("Getting all projects");
        var projects = await _projectService.GetAllAsync();
        return Ok(projects);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ProjectDto>> GetById(int id)
    {
        _logger.LogInformation("Getting project with id {Id}", id);
        var project = await _projectService.GetByIdAsync(id);
        if (project == null)
        {
            _logger.LogWarning("Project with id {Id} not found", id);
            return NotFound();
        }
        return Ok(project);
    }

    [HttpPost("search")]
    public async Task<ActionResult<IEnumerable<ProjectDto>>> Search([FromBody] ProjectFilterDto filter)
    {
        _logger.LogInformation("Searching projects with filter: SearchTerm={SearchTerm}, CustomerId={CustomerId}, Status={Status}", 
            filter.SearchTerm, filter.CustomerId, filter.Status);
        var projects = await _projectService.SearchAsync(filter);
        return Ok(projects);
    }

    [HttpPost]
    public async Task<ActionResult<ProjectDto>> Create([FromBody] CreateProjectDto dto)
    {
        _logger.LogInformation("Creating new project: {ProjectName}", dto.ProjectName);
        try
        {
            var project = await _projectService.CreateAsync(dto);
            _logger.LogInformation("Successfully created project with id {Id}", project.Id);
            return CreatedAtAction(nameof(GetById), new { id = project.Id }, project);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating project");
            return StatusCode(500, "An error occurred while creating the project");
        }
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<ProjectDto>> Update(int id, [FromBody] UpdateProjectDto dto)
    {
        _logger.LogInformation("Updating project with id {Id}", id);
        try
        {
            var project = await _projectService.UpdateAsync(id, dto);
            _logger.LogInformation("Successfully updated project with id {Id}", id);
            return Ok(project);
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "Project with id {Id} not found", id);
            return NotFound(ex.Message);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating project with id {Id}", id);
            return StatusCode(500, "An error occurred while updating the project");
        }
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        _logger.LogInformation("Deleting project with id {Id}", id);
        try
        {
            await _projectService.DeleteAsync(id);
            _logger.LogInformation("Successfully deleted project with id {Id}", id);
            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "Project with id {Id} not found", id);
            return NotFound(ex.Message);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting project with id {Id}", id);
            return StatusCode(500, "An error occurred while deleting the project");
        }
    }

    [HttpPut("{id}/work-team")]
    public async Task<ActionResult<ProjectDto>> UpdateWorkTeam(int id, [FromBody] WorkTeamUpdateDto dto)
    {
        _logger.LogInformation("Updating work team for project with id {Id}", id);
        try
        {
            var project = await _projectService.UpdateWorkTeamAsync(id, dto.WorkTeam);
            _logger.LogInformation("Successfully updated work team for project with id {Id}", id);
            return Ok(project);
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "Project with id {Id} not found", id);
            return NotFound(ex.Message);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating work team for project with id {Id}", id);
            return StatusCode(500, "An error occurred while updating the work team");
        }
    }

    [HttpGet("{id}/calculate")]
    public async Task<ActionResult<ProjectCalculationDto>> CalculateCost(int id)
    {
        _logger.LogInformation("Calculating cost for project with id {Id}", id);
        try
        {
            var (cost, profitability) = await _projectService.CalculateCostAsync(id);
            return Ok(new ProjectCalculationDto 
            { 
                Cost = cost, 
                Profitability = profitability 
            });
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "Project with id {Id} not found", id);
            return NotFound(ex.Message);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error calculating cost for project with id {Id}", id);
            return StatusCode(500, "An error occurred while calculating cost");
        }
    }

    // Payment Management Endpoints
    [HttpGet("{projectId}/payments")]
    public async Task<ActionResult<IEnumerable<PaymentDto>>> GetProjectPayments(int projectId)
    {
        _logger.LogInformation("Getting payments for project with id {ProjectId}", projectId);
        try
        {
            var payments = await _paymentService.GetPaymentsByProjectIdAsync(projectId);
            return Ok(payments);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting payments for project with id {ProjectId}", projectId);
            return StatusCode(500, "An error occurred while getting payments");
        }
    }

    [HttpGet("payments/{paymentId}")]
    public async Task<ActionResult<PaymentDto>> GetPaymentById(int paymentId)
    {
        _logger.LogInformation("Getting payment with id {PaymentId}", paymentId);
        try
        {
            var payment = await _paymentService.GetPaymentByIdAsync(paymentId);
            if (payment == null)
            {
                _logger.LogWarning("Payment with id {PaymentId} not found", paymentId);
                return NotFound();
            }
            return Ok(payment);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting payment with id {PaymentId}", paymentId);
            return StatusCode(500, "An error occurred while getting payment");
        }
    }

    [HttpPost("payments")]
    public async Task<ActionResult<PaymentDto>> CreatePayment([FromBody] CreatePaymentDto dto)
    {
        _logger.LogInformation("Creating new payment for project {ProjectId}", dto.ProjectId);
        try
        {
            var payment = await _paymentService.CreatePaymentAsync(dto);
            _logger.LogInformation("Successfully created payment with id {PaymentId}", payment.Id);
            return CreatedAtAction(nameof(GetPaymentById), new { paymentId = payment.Id }, payment);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating payment for project {ProjectId}", dto.ProjectId);
            return StatusCode(500, "An error occurred while creating payment");
        }
    }

    [HttpPut("payments/{paymentId}")]
    public async Task<ActionResult<PaymentDto>> UpdatePayment(int paymentId, [FromBody] UpdatePaymentDto dto)
    {
        _logger.LogInformation("Updating payment with id {PaymentId}", paymentId);
        try
        {
            var payment = await _paymentService.UpdatePaymentAsync(paymentId, dto);
            _logger.LogInformation("Successfully updated payment with id {PaymentId}", paymentId);
            return Ok(payment);
        }
        catch (ArgumentException ex)
        {
            _logger.LogWarning(ex, "Payment with id {PaymentId} not found", paymentId);
            return NotFound(ex.Message);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating payment with id {PaymentId}", paymentId);
            return StatusCode(500, "An error occurred while updating payment");
        }
    }

    [HttpDelete("payments/{paymentId}")]
    public async Task<ActionResult> DeletePayment(int paymentId)
    {
        _logger.LogInformation("Deleting payment with id {PaymentId}", paymentId);
        try
        {
            var result = await _paymentService.DeletePaymentAsync(paymentId);
            if (!result)
            {
                _logger.LogWarning("Payment with id {PaymentId} not found", paymentId);
                return NotFound();
            }
            _logger.LogInformation("Successfully deleted payment with id {PaymentId}", paymentId);
            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting payment with id {PaymentId}", paymentId);
            return StatusCode(500, "An error occurred while deleting payment");
        }
    }

    [HttpGet("{projectId}/payments/summary")]
    public async Task<ActionResult<PaymentSummaryDto>> GetPaymentSummary(int projectId)
    {
        _logger.LogInformation("Getting payment summary for project with id {ProjectId}", projectId);
        try
        {
            var summary = await _paymentService.GetPaymentSummaryAsync(projectId);
            return Ok(summary);
        }
        catch (ArgumentException ex)
        {
            _logger.LogWarning(ex, "Project with id {ProjectId} not found", projectId);
            return NotFound(ex.Message);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting payment summary for project with id {ProjectId}", projectId);
            return StatusCode(500, "An error occurred while getting payment summary");
        }
    }

    [HttpPost("{projectId}/payments/setup")]
    public async Task<ActionResult> SetupPaymentSchedule(int projectId, [FromBody] PaymentSettingsDto dto)
    {
        _logger.LogInformation("Setting up payment schedule for project with id {ProjectId}", projectId);
        try
        {
            dto.ProjectId = projectId; // Ensure consistency
            var result = await _paymentService.SetupPaymentScheduleAsync(dto);
            if (!result)
            {
                _logger.LogWarning("Project with id {ProjectId} not found", projectId);
                return NotFound();
            }
            _logger.LogInformation("Successfully set up payment schedule for project with id {ProjectId}", projectId);
            return Ok();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error setting up payment schedule for project with id {ProjectId}", projectId);
            return StatusCode(500, "An error occurred while setting up payment schedule");
        }
    }

    [HttpPut("payments/{paymentId}/mark-received")]
    public async Task<ActionResult> MarkPaymentAsReceived(int paymentId, [FromBody] MarkPaymentReceivedDto dto)
    {
        _logger.LogInformation("Marking payment with id {PaymentId} as received", paymentId);
        try
        {
            var result = await _paymentService.MarkPaymentAsReceivedAsync(paymentId, dto.ReceiptDate, dto.Comments);
            if (!result)
            {
                _logger.LogWarning("Payment with id {PaymentId} not found", paymentId);
                return NotFound();
            }
            _logger.LogInformation("Successfully marked payment with id {PaymentId} as received", paymentId);
            return Ok();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error marking payment with id {PaymentId} as received", paymentId);
            return StatusCode(500, "An error occurred while marking payment as received");
        }
    }
}

public class WorkTeamUpdateDto
{
    public List<ProjectEmployeeDto> WorkTeam { get; set; } = new();
}

public class ProjectCalculationDto
{
    public decimal Cost { get; set; }
    public decimal Profitability { get; set; }
}

public class MarkPaymentReceivedDto
{
    public DateTime ReceiptDate { get; set; }
    public string? Comments { get; set; }
}