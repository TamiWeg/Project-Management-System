using CustomerProjectManagement.Domain.Enums;

namespace CustomerProjectManagement.Application.DTOs;

public class RevenueAnalysisReportDto
{
    public decimal TotalRevenue { get; set; }
    public decimal ReceivedRevenue { get; set; }
    public decimal PendingRevenue { get; set; }
    public decimal OverdueRevenue { get; set; }
    public decimal CollectionRate { get; set; }
    public List<RevenueDetailDto> RevenueDetails { get; set; } = new();
    public DateRangeDto DateRange { get; set; } = null!;
    public DateTime GeneratedAt { get; set; }
}

public class RevenueDetailDto
{
    public string CustomerName { get; set; } = string.Empty;
    public string ProjectName { get; set; } = string.Empty;
    public decimal QuoteAmount { get; set; }
    public decimal ClosingAmount { get; set; }
    public decimal AdvanceReceived { get; set; }
    public decimal BalanceDue { get; set; }
    public PaymentStatus PaymentStatus { get; set; }
    public DateTime? ExpectedDate { get; set; }
    public DateTime? ActualReceiptDate { get; set; }
    public int DaysOverdue { get; set; }
    public decimal CollectionRate { get; set; }
}

public class ExpenseBreakdownReportDto
{
    public decimal TotalExpenses { get; set; }
    public List<ExpenseDetailDto> ExpenseDetails { get; set; } = new();
    public List<ExpenseByCategoryDto> ExpensesByCategory { get; set; } = new();
    public DateRangeDto DateRange { get; set; } = null!;
    public DateTime GeneratedAt { get; set; }
}

public class ExpenseDetailDto
{
    public DateTime ExpenseDate { get; set; }
    public ExpenseType ExpenseCategory { get; set; }
    public string CategoryName { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public string? VendorRecipient { get; set; }
    public string? ProjectAllocation { get; set; }
    public string? EmployeeAllocation { get; set; }
    public string? ReceiptInvoiceNumber { get; set; }
    public decimal PercentageOfTotal { get; set; }
}

public class SimplifiedProjectProfitabilityReportDto
{
    public decimal TotalRevenue { get; set; }
    public decimal TotalCosts { get; set; }
    public decimal TotalProfit { get; set; }
    public decimal OverallProfitMargin { get; set; }
    public List<ProjectProfitabilityDetailDto> ProjectDetails { get; set; } = new();
    public DateRangeDto DateRange { get; set; } = null!;
    public DateTime GeneratedAt { get; set; }
}

public class ProjectProfitabilityDetailDto
{
    public string CustomerName { get; set; } = string.Empty;
    public string ProjectName { get; set; } = string.Empty;
    public ProjectStatus ProjectStatus { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public decimal TotalRevenue { get; set; }
    public decimal DirectExpenses { get; set; }
    public decimal EmployeeCosts { get; set; }
    public decimal TotalCosts { get; set; }
    public decimal NetProfit { get; set; }
    public decimal ProfitMargin { get; set; }
    public decimal ROI { get; set; }
    public decimal PaymentCollectionRate { get; set; }
    public List<EmployeeHourDetailDto> EmployeeDetails { get; set; } = new();
    public decimal TotalHours { get; set; }
}

public class EmployeeHourDetailDto
{
    public string EmployeeName { get; set; } = string.Empty;
    public decimal Hours { get; set; }
    public decimal HourlyRate { get; set; }
    public decimal TotalCost { get; set; }
}

public class SimplifiedCashFlowReportDto
{
    public decimal OpeningBalance { get; set; }
    public decimal TotalInflow { get; set; }
    public decimal TotalOutflow { get; set; }
    public decimal ClosingBalance { get; set; }
    public List<CashFlowDetailDto> CashFlowDetails { get; set; } = new();
    public DateRangeDto DateRange { get; set; } = null!;
    public DateTime GeneratedAt { get; set; }
}

public class CashFlowDetailDto
{
    public DateTime Date { get; set; }
    public string TransactionType { get; set; } = string.Empty; // "Inflow" or "Outflow"
    public string Category { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string? CustomerVendor { get; set; }
    public string? Project { get; set; }
    public decimal InflowAmount { get; set; }
    public decimal OutflowAmount { get; set; }
    public decimal RunningBalance { get; set; }
}

public class AccountsReceivableReportDto
{
    public decimal TotalOutstanding { get; set; }
    public decimal Current { get; set; }
    public decimal Days31To60 { get; set; }
    public decimal Days61To90 { get; set; }
    public decimal Over90Days { get; set; }
    public List<AccountsReceivableDetailDto> ReceivableDetails { get; set; } = new();
    public DateRangeDto DateRange { get; set; } = null!;
    public DateTime GeneratedAt { get; set; }
}

public class AccountsReceivableDetailDto
{
    public string CustomerName { get; set; } = string.Empty;
    public string ProjectName { get; set; } = string.Empty;
    public DateTime InvoiceDate { get; set; }
    public DateTime DueDate { get; set; }
    public decimal OriginalAmount { get; set; }
    public decimal BalanceDue { get; set; }
    public decimal CurrentAmount { get; set; } // 0-30 days
    public decimal Days31To60Amount { get; set; }
    public decimal Days61To90Amount { get; set; }
    public decimal Over90DaysAmount { get; set; }
    public int DaysOverdue { get; set; }
}

