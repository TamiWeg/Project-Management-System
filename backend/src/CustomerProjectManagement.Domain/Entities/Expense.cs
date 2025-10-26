using CustomerProjectManagement.Domain.Enums;

namespace CustomerProjectManagement.Domain.Entities;

public class Expense
{
    public int Id { get; set; }

    public DateTime ExpenseDate { get; set; }
    public ExpenseType ExpenseType { get; set; }
    public string? OtherExpenseType { get; set; }
    public string Description { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public string? Comments { get; set; }

    public int? ProjectId { get; set; }
    public Project? Project { get; set; }

    public int? EmployeeId { get; set; }
    public Employee? Employee { get; set; }

    public bool IsAutomatic { get; set; } = false;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }
    public bool IsDeleted { get; set; } = false;

    public ICollection<ExpenseAttachment> Attachments { get; set; } = new List<ExpenseAttachment>();
}