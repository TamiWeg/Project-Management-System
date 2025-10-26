using Microsoft.AspNetCore.Mvc;
using CustomerProjectManagement.Application.Interfaces;
using CustomerProjectManagement.Application.DTOs;

namespace CustomerProjectManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class EmployeeController : ControllerBase
{
    private readonly IEmployeeService _employeeService;
    private readonly ILogger<EmployeeController> _logger;

    public EmployeeController(IEmployeeService employeeService, ILogger<EmployeeController> logger)
    {
        _employeeService = employeeService;
        _logger = logger;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<EmployeeDto>>> GetAll()
    {
        _logger.LogInformation("Getting all employees");
        var employees = await _employeeService.GetAllAsync();
        return Ok(employees);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<EmployeeDto>> GetById(int id)
    {
        _logger.LogInformation("Getting employee with id {Id}", id);
        var employee = await _employeeService.GetByIdAsync(id);
        if (employee == null)
        {
            _logger.LogWarning("Employee with id {Id} not found", id);
            return NotFound();
        }
        return Ok(employee);
    }

    [HttpPost("search")]
    public async Task<ActionResult<IEnumerable<EmployeeDto>>> Search([FromBody] EmployeeFilterDto filter)
    {
        _logger.LogInformation("Searching employees with filter: SearchTerm={SearchTerm}, Status={Status}, PaymentType={PaymentType}", 
            filter.SearchTerm, filter.Status, filter.PaymentType);
        var employees = await _employeeService.SearchAsync(filter);
        return Ok(employees);
    }

    [HttpPost]
    public async Task<ActionResult<EmployeeDto>> Create([FromBody] CreateEmployeeDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.EmployeeName))
        {
            return BadRequest("Employee name is required");
        }

        if (dto.StartDate > DateTime.Now)
        {
            return BadRequest("Start date cannot be in the future");
        }

        try
        {
            _logger.LogInformation("Creating new employee: {EmployeeName}", dto.EmployeeName);
            var employee = await _employeeService.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = employee.Id }, employee);
        }
        catch (ArgumentException ex)
        {
            _logger.LogWarning("Invalid data for employee creation: {Message}", ex.Message);
            return BadRequest(ex.Message);
        }
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<EmployeeDto>> Update(int id, [FromBody] UpdateEmployeeDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.EmployeeName))
        {
            return BadRequest("Employee name is required");
        }

        if (dto.StartDate > DateTime.Now)
        {
            return BadRequest("Start date cannot be in the future");
        }

        try
        {
            _logger.LogInformation("Updating employee with id {Id}", id);
            var employee = await _employeeService.UpdateAsync(id, dto);
            if (employee == null)
            {
                _logger.LogWarning("Employee with id {Id} not found for update", id);
                return NotFound();
            }
            return Ok(employee);
        }
        catch (ArgumentException ex)
        {
            _logger.LogWarning("Invalid data for employee update: {Message}", ex.Message);
            return BadRequest(ex.Message);
        }
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(int id)
    {
        _logger.LogInformation("Soft deleting employee with id {Id}", id);
        var result = await _employeeService.DeleteAsync(id);
        if (!result)
        {
            _logger.LogWarning("Employee with id {Id} not found for deletion", id);
            return NotFound();
        }
        return NoContent();
    }

    [HttpGet("{id}/salary-history")]
    public async Task<ActionResult<IEnumerable<SalaryRecordDto>>> GetSalaryHistory(int id)
    {
        _logger.LogInformation("Getting salary history for employee {Id}", id);
        var salaryHistory = await _employeeService.GetSalaryHistoryAsync(id);
        return Ok(salaryHistory);
    }

    [HttpGet("{id}/current-salary")]
    public async Task<ActionResult<SalaryRecordDto>> GetCurrentSalary(int id)
    {
        _logger.LogInformation("Getting current salary for employee {Id}", id);
        var currentSalary = await _employeeService.GetCurrentSalaryAsync(id);
        if (currentSalary == null)
        {
            return NotFound("No current salary found for this employee");
        }
        return Ok(currentSalary);
    }

    [HttpPost("salary")]
    public async Task<ActionResult<SalaryRecordDto>> CreateSalaryRecord([FromBody] CreateSalaryRecordDto dto)
    {
        if (dto.Amount <= 0)
        {
            return BadRequest("Salary amount must be positive");
        }

        try
        {
            _logger.LogInformation("Creating salary record for employee {EmployeeId}", dto.EmployeeId);
            var salaryRecord = await _employeeService.CreateSalaryRecordAsync(dto);
            return Ok(salaryRecord);
        }
        catch (ArgumentException ex)
        {
            _logger.LogWarning("Invalid data for salary record creation: {Message}", ex.Message);
            return BadRequest(ex.Message);
        }
    }
}