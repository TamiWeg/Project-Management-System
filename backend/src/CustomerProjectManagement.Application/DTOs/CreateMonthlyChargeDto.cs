using CustomerProjectManagement.Domain.Enums;

namespace CustomerProjectManagement.Application.DTOs;

public class CreateMonthlyChargeDto
{
    public int ProjectId { get; set; }
    public BillingType BillingType { get; set; }
    public string? CustomBillingType { get; set; }
    public string BillingDescription { get; set; } = string.Empty;
    public decimal MonthlyPricePerCustomer { get; set; }
    public decimal MonthlyCostToYou { get; set; }
    public DateTime BillingStartDate { get; set; }
    public DateTime? BillingEndDate { get; set; }
    public MonthlyChargeStatus Status { get; set; } = MonthlyChargeStatus.Active;
    public string? Comments { get; set; }
}