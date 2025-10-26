using CustomerProjectManagement.Domain.Enums;

namespace CustomerProjectManagement.Application.DTOs;

public class MonthlyChargeDto
{
    public int Id { get; set; }
    public int ProjectId { get; set; }
    public BillingType BillingType { get; set; }
    public string BillingTypeDisplay { get; set; } = string.Empty;
    public string? CustomBillingType { get; set; }
    public string BillingDescription { get; set; } = string.Empty;
    public decimal MonthlyPricePerCustomer { get; set; }
    public decimal MonthlyCostToYou { get; set; }
    public DateTime BillingStartDate { get; set; }
    public DateTime? BillingEndDate { get; set; }
    public MonthlyChargeStatus Status { get; set; }
    public string StatusDisplay { get; set; } = string.Empty;
    public string? Comments { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    
    // Calculated fields
    public decimal NetMonthlyProfit { get; set; }
    public decimal ProfitPercentage { get; set; }
    public bool IsCurrentlyActive { get; set; }
    public bool IsFutureCharge { get; set; }
}