using CustomerProjectManagement.Domain.Enums;

namespace CustomerProjectManagement.Application.DTOs;

public class PaymentDto
{
    public int Id { get; set; }
    public int ProjectId { get; set; }
    public int PaymentNumber { get; set; }
    public DateTime ScheduledDate { get; set; }
    public decimal Amount { get; set; }
    public PaymentStatus Status { get; set; }
    public string StatusDisplay { get; set; } = string.Empty;
    public DateTime? ActualReceiptDate { get; set; }
    public string? Comments { get; set; }
    public bool IsOverdue => Status == PaymentStatus.Pending && ScheduledDate < DateTime.Now;
}