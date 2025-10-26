using CustomerProjectManagement.Domain.Enums;
using System.ComponentModel.DataAnnotations;

namespace CustomerProjectManagement.Application.DTOs;

public class PaymentSettingsDto
{
    [Required]
    public int ProjectId { get; set; }
    
    [Required]
    public ProjectPaymentType PaymentType { get; set; }
    
    public decimal? AdvanceAmount { get; set; }
    
    public decimal? BalanceAmount { get; set; }
    
    public int? NumberOfPayments { get; set; }
    
    public List<PaymentScheduleDto>? PaymentSchedule { get; set; }
}

public class PaymentScheduleDto
{
    [Required]
    public int PaymentNumber { get; set; }
    
    [Required]
    public DateTime ScheduledDate { get; set; }
    
    [Required]
    [Range(0.01, double.MaxValue)]
    public decimal Amount { get; set; }
}