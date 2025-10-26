namespace CustomerProjectManagement.Application.DTOs;

public class MonthlyChargeSummaryDto
{
    public int ProjectId { get; set; }
    public string ProjectName { get; set; } = string.Empty;
    public string? CustomerName { get; set; }
    
    // Financial summary
    public decimal TotalMonthlyIncome { get; set; }
    public decimal TotalMonthlyCosts { get; set; }
    public decimal NetMonthlyProfit { get; set; }
    public decimal ProfitPercentage { get; set; }
    
    // Charge counts
    public int ActiveChargesCount { get; set; }
    public int InactiveChargesCount { get; set; }
    public int FutureChargesCount { get; set; }
    public int TotalChargesCount { get; set; }
    
    // Date ranges
    public DateTime? EarliestStartDate { get; set; }
    public DateTime? LatestEndDate { get; set; }
    
    // Breakdown by billing type
    public List<BillingTypeSummary> BillingTypeBreakdown { get; set; } = new();
}

public class BillingTypeSummary
{
    public string BillingType { get; set; } = string.Empty;
    public int Count { get; set; }
    public decimal TotalIncome { get; set; }
    public decimal TotalCosts { get; set; }
    public decimal NetProfit { get; set; }
}