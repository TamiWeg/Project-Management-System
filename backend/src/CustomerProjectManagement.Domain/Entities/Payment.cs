using CustomerProjectManagement.Domain.Enums;

namespace CustomerProjectManagement.Domain.Entities;

public class Payment
{
    public int Id { get; set; }
    public int ProjectId { get; set; }
    public int PaymentNumber { get; set; }
    public DateTime ScheduledDate { get; set; }
    public decimal Amount { get; set; }
    public PaymentStatus Status { get; set; }
    public DateTime? ActualReceiptDate { get; set; }
    public string? Comments { get; set; }
    public bool IsDeleted { get; set; }

    // Navigation properties
    public virtual Project Project { get; set; } = null!;
}