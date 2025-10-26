using CustomerProjectManagement.Domain.Enums;

namespace CustomerProjectManagement.Application.DTOs;

public class ExpenseDto
{
    public int Id { get; set; }
    public DateTime ExpenseDate { get; set; }
    public ExpenseType ExpenseType { get; set; }
    public string ExpenseTypeDisplay { get; set; } = string.Empty;
    public string? OtherExpenseType { get; set; }
    public string Description { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public string? Comments { get; set; }
    public int? ProjectId { get; set; }
    public string? ProjectName { get; set; }
    public int? EmployeeId { get; set; }
    public string? EmployeeName { get; set; }
    public bool IsAutomatic { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public List<ExpenseAttachmentDto> Attachments { get; set; } = new();
}

public class ExpenseAttachmentDto
{
    public int Id { get; set; }
    public int ExpenseId { get; set; }
    public string FileName { get; set; } = string.Empty;
    public string FilePath { get; set; } = string.Empty;
    public long FileSize { get; set; }
    public string? ContentType { get; set; }
    public DateTime UploadedAt { get; set; }
}