using CustomerProjectManagement.Domain.Enums;

namespace CustomerProjectManagement.Application.DTOs;

public class IncomeReportDto
{
    public decimal TotalIncome { get; set; }
    public decimal ReceivedIncome { get; set; }
    public decimal PendingIncome { get; set; }
    public decimal OverdueIncome { get; set; }
    public decimal ExpectedFutureIncome { get; set; }

    public PaymentStatusBreakdown PaymentBreakdown { get; set; } = new();
    public List<ProjectIncomeDto> ProjectIncomes { get; set; } = new();
    public List<CustomerIncomeDto> CustomerIncomes { get; set; } = new();
    public List<MonthlyIncomeDto> MonthlyIncomes { get; set; } = new();
    public IncomeSourceBreakdown SourceBreakdown { get; set; } = new();

    public decimal CollectionRate { get; set; }
    public decimal AveragePaymentDelay { get; set; }
    public DateTime GeneratedAt { get; set; }
    public DateRangeDto DateRange { get; set; } = null!;
}

public class PaymentStatusBreakdown
{
    public int PaidCount { get; set; }
    public decimal PaidAmount { get; set; }

    public int PendingCount { get; set; }
    public decimal PendingAmount { get; set; }

    public int OverdueCount { get; set; }
    public decimal OverdueAmount { get; set; }

    public int CancelledCount { get; set; }
    public decimal CancelledAmount { get; set; }
}

public class ProjectIncomeDto
{
    public int ProjectId { get; set; }
    public string ProjectName { get; set; } = string.Empty;
    public string? CustomerName { get; set; }
    public decimal TotalRevenue { get; set; }
    public decimal ReceivedAmount { get; set; }
    public decimal PendingAmount { get; set; }
    public ProjectStatus Status { get; set; }
    public int PaymentCount { get; set; }
    public decimal CollectionRate { get; set; }
}

public class CustomerIncomeDto
{
    public int CustomerId { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public decimal TotalRevenue { get; set; }
    public decimal ReceivedAmount { get; set; }
    public decimal PendingAmount { get; set; }
    public int ProjectCount { get; set; }
    public decimal AverageProjectValue { get; set; }
    public string PaymentReliability { get; set; } = string.Empty; // Excellent, Good, Fair, Poor
}

public class MonthlyIncomeDto
{
    public string Month { get; set; } = string.Empty;
    public int Year { get; set; }
    public decimal TotalIncome { get; set; }
    public decimal ReceivedIncome { get; set; }
    public decimal PendingIncome { get; set; }
    public decimal RecurringIncome { get; set; }
    public decimal OneTimeIncome { get; set; }
    public int PaymentCount { get; set; }
}

public class IncomeSourceBreakdown
{
    public decimal ProjectPayments { get; set; }
    public decimal MonthlyCharges { get; set; }
    public decimal AdvancePayments { get; set; }
    public decimal OtherIncome { get; set; }

    public List<IncomeByTypeDto> ByPaymentType { get; set; } = new();
}

public class IncomeByTypeDto
{
    public string Type { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public decimal Percentage { get; set; }
    public int Count { get; set; }
}