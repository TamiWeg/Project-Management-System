namespace CustomerProjectManagement.Application.DTOs;

public class CashFlowReportDto
{
    public decimal CurrentBalance { get; set; }
    public List<CashFlowMonthDto> MonthlyForecast { get; set; } = new();
    public CashFlowSummary Summary { get; set; } = new();
    public CashFlowScenarios Scenarios { get; set; } = new();
    public DateTime GeneratedAt { get; set; }
    public int ForecastMonths { get; set; }
}

public class CashFlowMonthDto
{
    public string Month { get; set; } = string.Empty;
    public int Year { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }

    public decimal OpeningBalance { get; set; }

    public decimal ExpectedIncome { get; set; }
    public decimal ConfirmedIncome { get; set; }
    public decimal RecurringIncome { get; set; }
    public decimal ProjectedIncome { get; set; }
    public decimal TotalIncome { get; set; }

    public decimal FixedExpenses { get; set; }
    public decimal VariableExpenses { get; set; }
    public decimal SalaryExpenses { get; set; }
    public decimal ProjectedExpenses { get; set; }
    public decimal TotalExpenses { get; set; }

    public decimal NetCashFlow { get; set; }
    public decimal ClosingBalance { get; set; }

    public List<CashFlowItemDto> IncomeItems { get; set; } = new();
    public List<CashFlowItemDto> ExpenseItems { get; set; } = new();
}

public class CashFlowItemDto
{
    public string Type { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public DateTime Date { get; set; }
    public string Source { get; set; } = string.Empty; // Project, Customer, Employee, etc.
    public bool IsConfirmed { get; set; }
    public bool IsRecurring { get; set; }
}

public class CashFlowSummary
{
    public decimal TotalExpectedIncome { get; set; }
    public decimal TotalExpectedExpenses { get; set; }
    public decimal NetCashFlow { get; set; }
    public decimal ProjectedEndBalance { get; set; }

    public int MonthsWithPositiveCashFlow { get; set; }
    public int MonthsWithNegativeCashFlow { get; set; }
    public decimal LowestProjectedBalance { get; set; }
    public string? LowestBalanceMonth { get; set; }
    public decimal HighestProjectedBalance { get; set; }
    public string? HighestBalanceMonth { get; set; }

    public decimal AverageMonthlyIncome { get; set; }
    public decimal AverageMonthlyExpenses { get; set; }
    public decimal AverageMonthlyProfit { get; set; }
}

public class CashFlowScenarios
{
    public CashFlowScenarioDto BestCase { get; set; } = new();
    public CashFlowScenarioDto WorstCase { get; set; } = new();
    public CashFlowScenarioDto MostLikely { get; set; } = new();
}

public class CashFlowScenarioDto
{
    public string ScenarioName { get; set; } = string.Empty;
    public decimal ProjectedEndBalance { get; set; }
    public decimal TotalIncome { get; set; }
    public decimal TotalExpenses { get; set; }
    public decimal NetCashFlow { get; set; }
    public string Description { get; set; } = string.Empty;
    public List<string> Assumptions { get; set; } = new();
}