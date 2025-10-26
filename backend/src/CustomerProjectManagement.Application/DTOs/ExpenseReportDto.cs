using CustomerProjectManagement.Domain.Enums;

namespace CustomerProjectManagement.Application.DTOs;

public class ExpenseReportDto
{
    public decimal TotalExpenses { get; set; }
    public decimal AutomaticExpenses { get; set; }
    public decimal ManualExpenses { get; set; }
    public decimal EmployeeSalaries { get; set; }
    public decimal OperationalExpenses { get; set; }
    public decimal ProjectExpenses { get; set; }

    public List<ExpenseByCategoryDto> ExpensesByCategory { get; set; } = new();
    public List<MonthlyExpenseDto> MonthlyExpenses { get; set; } = new();
    public List<TopExpenseItemDto> TopExpenseItems { get; set; } = new();
    public List<ProjectExpenseDto> ProjectExpensesList { get; set; } = new();
    public YearOverYearComparison? YearComparison { get; set; }

    public decimal AverageMonthlyExpense { get; set; }
    public decimal ExpenseGrowthRate { get; set; }
    public DateTime GeneratedAt { get; set; }
    public DateRangeDto DateRange { get; set; } = null!;
}

public class ExpenseByCategoryDto
{
    public ExpenseType Category { get; set; }
    public string CategoryName { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public decimal Percentage { get; set; }
    public int Count { get; set; }
    public decimal AverageAmount { get; set; }
    public decimal MonthOverMonthChange { get; set; }
}

public class MonthlyExpenseDto
{
    public string Month { get; set; } = string.Empty;
    public int Year { get; set; }
    public decimal TotalExpenses { get; set; }
    public decimal SalaryExpenses { get; set; }
    public decimal OperationalExpenses { get; set; }
    public decimal ProjectExpenses { get; set; }
    public decimal OtherExpenses { get; set; }
    public int ExpenseCount { get; set; }
    public decimal PercentageChange { get; set; }
}

public class TopExpenseItemDto
{
    public int Id { get; set; }
    public DateTime ExpenseDate { get; set; }
    public string Description { get; set; } = string.Empty;
    public ExpenseType Type { get; set; }
    public string TypeName { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public string? ProjectName { get; set; }
    public string? EmployeeName { get; set; }
    public bool IsAutomatic { get; set; }
}

public class ProjectExpenseDto
{
    public int ProjectId { get; set; }
    public string ProjectName { get; set; } = string.Empty;
    public decimal TotalExpenses { get; set; }
    public decimal SalaryAllocations { get; set; }
    public decimal DirectExpenses { get; set; }
    public int ExpenseCount { get; set; }
    public List<ExpenseByCategoryDto> CategoryBreakdown { get; set; } = new();
}

public class YearOverYearComparison
{
    public int CurrentYear { get; set; }
    public decimal CurrentYearTotal { get; set; }
    public int PreviousYear { get; set; }
    public decimal PreviousYearTotal { get; set; }
    public decimal ChangeAmount { get; set; }
    public decimal ChangePercent { get; set; }

    public List<CategoryComparisonDto> CategoryComparisons { get; set; } = new();
}

public class CategoryComparisonDto
{
    public string Category { get; set; } = string.Empty;
    public decimal CurrentYearAmount { get; set; }
    public decimal PreviousYearAmount { get; set; }
    public decimal ChangePercent { get; set; }
}