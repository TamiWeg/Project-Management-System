using CustomerProjectManagement.Domain.Enums;
using System.ComponentModel.DataAnnotations;

namespace CustomerProjectManagement.Application.DTOs;

public class UpdatePaymentDto
{
    [Required]
    public int PaymentNumber { get; set; }
    
    [Required]
    public DateTime ScheduledDate { get; set; }
    
    [Required]
    [Range(0.01, double.MaxValue, ErrorMessage = "Amount must be greater than 0")]
    public decimal Amount { get; set; }
    
    [Required]
    public PaymentStatus Status { get; set; }
    
    public DateTime? ActualReceiptDate { get; set; }
    
    [MaxLength(1000)]
    public string? Comments { get; set; }
}