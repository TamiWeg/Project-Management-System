using CustomerProjectManagement.Domain.Enums;

namespace CustomerProjectManagement.Application.DTOs;

public class CreateExpenseDto
{
    public DateTime ExpenseDate { get; set; }
    public ExpenseType ExpenseType { get; set; }
    public string? OtherExpenseType { get; set; }
    public string Description { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public string? Comments { get; set; }
    public int? ProjectId { get; set; }
}