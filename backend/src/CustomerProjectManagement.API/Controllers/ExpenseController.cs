using Microsoft.AspNetCore.Mvc;
using CustomerProjectManagement.Application.Interfaces;
using CustomerProjectManagement.Application.DTOs;

namespace CustomerProjectManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ExpenseController : ControllerBase
{
    private readonly IExpenseService _expenseService;
    private readonly ILogger<ExpenseController> _logger;

    public ExpenseController(IExpenseService expenseService, ILogger<ExpenseController> logger)
    {
        _expenseService = expenseService;
        _logger = logger;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<ExpenseDto>>> GetAll()
    {
        _logger.LogInformation("Getting all expenses");
        var expenses = await _expenseService.GetAllAsync();
        return Ok(expenses);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ExpenseDto>> GetById(int id)
    {
        _logger.LogInformation("Getting expense with id {Id}", id);
        var expense = await _expenseService.GetByIdAsync(id);
        if (expense == null)
        {
            _logger.LogWarning("Expense with id {Id} not found", id);
            return NotFound();
        }
        return Ok(expense);
    }

    [HttpPost("search")]
    public async Task<ActionResult<IEnumerable<ExpenseDto>>> Search([FromBody] ExpenseFilterDto filter)
    {
        _logger.LogInformation("Searching expenses with filter");
        var expenses = await _expenseService.SearchAsync(filter);
        return Ok(expenses);
    }

    [HttpGet("smart-search")]
    public async Task<ActionResult<IEnumerable<ExpenseDto>>> SmartSearch([FromQuery] string searchTerm)
    {
        _logger.LogInformation("Smart searching expenses with term: {SearchTerm}", searchTerm);
        var expenses = await _expenseService.SmartSearchAsync(searchTerm);
        return Ok(expenses);
    }

    [HttpGet("search-suggestions")]
    public async Task<ActionResult<IEnumerable<string>>> GetSearchSuggestions([FromQuery] string term)
    {
        _logger.LogInformation("Getting search suggestions for term: {Term}", term);
        var suggestions = await _expenseService.GetSearchSuggestionsAsync(term);
        return Ok(suggestions);
    }

    [HttpPost]
    public async Task<ActionResult<ExpenseDto>> Create([FromBody] CreateExpenseDto dto)
    {
        _logger.LogInformation("Creating new expense");
        try
        {
            var expense = await _expenseService.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = expense.Id }, expense);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating expense");
            return BadRequest(new { message = "Failed to create expense", error = ex.Message });
        }
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<ExpenseDto>> Update(int id, [FromBody] UpdateExpenseDto dto)
    {
        _logger.LogInformation("Updating expense with id {Id}", id);
        try
        {
            var expense = await _expenseService.UpdateAsync(id, dto);
            if (expense == null)
            {
                _logger.LogWarning("Expense with id {Id} not found for update", id);
                return NotFound();
            }
            return Ok(expense);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating expense with id {Id}", id);
            return BadRequest(new { message = "Failed to update expense", error = ex.Message });
        }
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(int id)
    {
        _logger.LogInformation("Deleting expense with id {Id}", id);
        try
        {
            var result = await _expenseService.DeleteAsync(id);
            if (!result)
            {
                _logger.LogWarning("Expense with id {Id} not found for deletion", id);
                return NotFound();
            }
            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting expense with id {Id}", id);
            return BadRequest(new { message = "Failed to delete expense", error = ex.Message });
        }
    }

    [HttpGet("summary/monthly/{year}/{month}")]
    public async Task<ActionResult<ExpenseSummaryDto>> GetMonthlySummary(int year, int month)
    {
        _logger.LogInformation("Getting monthly summary for {Year}/{Month}", year, month);

        if (month < 1 || month > 12)
        {
            return BadRequest(new { message = "Invalid month. Must be between 1 and 12." });
        }

        var summary = await _expenseService.GetMonthlySummaryAsync(year, month);
        return Ok(summary);
    }

    [HttpGet("summary/annual/{year}")]
    public async Task<ActionResult<ExpenseSummaryDto>> GetAnnualSummary(int year)
    {
        _logger.LogInformation("Getting annual summary for {Year}", year);
        var summary = await _expenseService.GetAnnualSummaryAsync(year);
        return Ok(summary);
    }

    [HttpGet("automatic/{year}/{month}")]
    public async Task<ActionResult<IEnumerable<AutomaticExpenseDto>>> GetAutomaticExpenses(int year, int month)
    {
        _logger.LogInformation("Getting automatic expenses for {Year}/{Month}", year, month);

        if (month < 1 || month > 12)
        {
            return BadRequest(new { message = "Invalid month. Must be between 1 and 12." });
        }

        var expenses = await _expenseService.GetAutomaticExpensesAsync(year, month);
        return Ok(expenses);
    }

    [HttpPost("{id}/attachment")]
    public async Task<ActionResult<ExpenseAttachmentDto>> UploadAttachment(int id, IFormFile file)
    {
        _logger.LogInformation("Uploading attachment for expense {Id}", id);

        if (file == null || file.Length == 0)
        {
            return BadRequest(new { message = "No file provided" });
        }

        if (file.Length > 10 * 1024 * 1024) // 10MB limit
        {
            return BadRequest(new { message = "File size exceeds 10MB limit" });
        }

        var allowedExtensions = new[] { ".pdf", ".jpg", ".jpeg", ".png", ".doc", ".docx", ".xls", ".xlsx" };
        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (!allowedExtensions.Contains(extension))
        {
            return BadRequest(new { message = "Invalid file type. Allowed types: PDF, JPG, PNG, DOC, DOCX, XLS, XLSX" });
        }

        try
        {
            var attachment = await _expenseService.UploadAttachmentAsync(id, file);
            if (attachment == null)
            {
                return NotFound(new { message = "Expense not found" });
            }
            return Ok(attachment);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error uploading attachment for expense {Id}", id);
            return BadRequest(new { message = "Failed to upload attachment", error = ex.Message });
        }
    }

    [HttpDelete("attachment/{attachmentId}")]
    public async Task<ActionResult> DeleteAttachment(int attachmentId)
    {
        _logger.LogInformation("Deleting attachment {AttachmentId}", attachmentId);
        try
        {
            var result = await _expenseService.DeleteAttachmentAsync(attachmentId);
            if (!result)
            {
                _logger.LogWarning("Attachment {AttachmentId} not found for deletion", attachmentId);
                return NotFound();
            }
            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting attachment {AttachmentId}", attachmentId);
            return BadRequest(new { message = "Failed to delete attachment", error = ex.Message });
        }
    }
}