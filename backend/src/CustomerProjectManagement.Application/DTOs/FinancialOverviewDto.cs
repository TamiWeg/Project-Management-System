namespace CustomerProjectManagement.Application.DTOs;

public class FinancialOverviewDto
{
    public decimal TotalRevenue { get; set; }
    public decimal ReceivedRevenue { get; set; }
    public decimal PendingRevenue { get; set; }
    public decimal ExpectedRevenue { get; set; }

    public decimal TotalExpenses { get; set; }
    public decimal EmployeeExpenses { get; set; }
    public decimal OperationalExpenses { get; set; }
    public decimal ProjectExpenses { get; set; }

    public decimal NetProfit { get; set; }
    public decimal GrossProfit { get; set; }
    public decimal ProfitMargin { get; set; }

    public decimal CurrentBalance { get; set; }
    public decimal ProjectedBalance { get; set; }

    public MonthlyComparisonDto? MonthComparison { get; set; }
    public List<MonthlyTrendDto> MonthlyTrends { get; set; } = new();

    public DateTime GeneratedAt { get; set; }
    public DateRangeDto DateRange { get; set; } = null!;
}

public class MonthlyComparisonDto
{
    public decimal CurrentMonthRevenue { get; set; }
    public decimal PreviousMonthRevenue { get; set; }
    public decimal RevenueChangePercent { get; set; }

    public decimal CurrentMonthExpenses { get; set; }
    public decimal PreviousMonthExpenses { get; set; }
    public decimal ExpensesChangePercent { get; set; }

    public decimal CurrentMonthProfit { get; set; }
    public decimal PreviousMonthProfit { get; set; }
    public decimal ProfitChangePercent { get; set; }
}

public class MonthlyTrendDto
{
    public string Month { get; set; } = string.Empty;
    public int Year { get; set; }
    public decimal Revenue { get; set; }
    public decimal Expenses { get; set; }
    public decimal Profit { get; set; }
    public int ProjectCount { get; set; }
}