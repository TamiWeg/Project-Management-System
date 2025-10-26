using CustomerProjectManagement.Domain.Enums;

namespace CustomerProjectManagement.Domain.Entities;

public class MonthlyCharge
{
    public int Id { get; set; }
    public int ProjectId { get; set; }
    public BillingType BillingType { get; set; }
    public string? CustomBillingType { get; set; } // Used when BillingType is "Other"
    public string BillingDescription { get; set; } = string.Empty;
    public decimal MonthlyPricePerCustomer { get; set; }
    public decimal MonthlyCostToYou { get; set; }
    public DateTime BillingStartDate { get; set; }
    public DateTime? BillingEndDate { get; set; }
    public MonthlyChargeStatus Status { get; set; }
    public string? Comments { get; set; }
    public bool IsDeleted { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }

    // Navigation properties
    public virtual Project Project { get; set; } = null!;

    // Calculated properties
    public decimal NetMonthlyProfit => MonthlyPricePerCustomer - MonthlyCostToYou;
    public decimal ProfitPercentage => MonthlyCostToYou > 0 
        ? ((MonthlyPricePerCustomer - MonthlyCostToYou) / MonthlyCostToYou) * 100 
        : 100;
    public bool IsCurrentlyActive => Status == MonthlyChargeStatus.Active && 
                                     BillingStartDate <= DateTime.Now && 
                                     (BillingEndDate == null || BillingEndDate >= DateTime.Now);
}