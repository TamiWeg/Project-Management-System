using Microsoft.AspNetCore.Mvc;
using CustomerProjectManagement.Application.Interfaces;
using CustomerProjectManagement.Application.DTOs;

namespace CustomerProjectManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CustomerController : ControllerBase
{
    private readonly ICustomerService _customerService;
    private readonly ILogger<CustomerController> _logger;

    public CustomerController(ICustomerService customerService, ILogger<CustomerController> logger)
    {
        _customerService = customerService;
        _logger = logger;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<CustomerDto>>> GetAll()
    {
        _logger.LogInformation("Getting all customers");
        var customers = await _customerService.GetAllAsync();
        return Ok(customers);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<CustomerDto>> GetById(int id)
    {
        _logger.LogInformation("Getting customer with id {Id}", id);
        var customer = await _customerService.GetByIdAsync(id);
        if (customer == null)
        {
            _logger.LogWarning("Customer with id {Id} not found", id);
            return NotFound();
        }
        return Ok(customer);
    }

    [HttpPost("search")]
    public async Task<ActionResult<IEnumerable<CustomerDto>>> Search([FromBody] CustomerFilterDto filter)
    {
        _logger.LogInformation("Searching customers with filter: SearchTerm={SearchTerm}, Status={Status}", 
            filter.SearchTerm, filter.Status);
        var customers = await _customerService.SearchAsync(filter);
        return Ok(customers);
    }

    [HttpPost]
    public async Task<ActionResult<CustomerDto>> Create([FromBody] CreateCustomerDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.CustomerName))
        {
            return BadRequest("Customer name is required");
        }

        _logger.LogInformation("Creating new customer: {CustomerName}", dto.CustomerName);
        var customer = await _customerService.CreateAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = customer.Id }, customer);
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<CustomerDto>> Update(int id, [FromBody] UpdateCustomerDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.CustomerName))
        {
            return BadRequest("Customer name is required");
        }

        _logger.LogInformation("Updating customer with id {Id}", id);
        var customer = await _customerService.UpdateAsync(id, dto);
        if (customer == null)
        {
            _logger.LogWarning("Customer with id {Id} not found for update", id);
            return NotFound();
        }
        return Ok(customer);
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(int id)
    {
        _logger.LogInformation("Soft deleting customer with id {Id}", id);
        var result = await _customerService.DeleteAsync(id);
        if (!result)
        {
            _logger.LogWarning("Customer with id {Id} not found for deletion", id);
            return NotFound();
        }
        return NoContent();
    }
}