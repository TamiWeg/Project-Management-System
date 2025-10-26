using CustomerProjectManagement.Domain.Enums;

namespace CustomerProjectManagement.Application.DTOs;

public class ExpenseSummaryDto
{
    public int Year { get; set; }
    public int? Month { get; set; }
    public decimal TotalManualExpenses { get; set; }
    public decimal TotalSalaries { get; set; }
    public decimal TotalExpenses { get; set; }
    public Dictionary<ExpenseType, decimal> ExpensesByType { get; set; } = new();
    public List<ExpenseDto> TopExpenses { get; set; } = new();
}

public class AutomaticExpenseDto
{
    public int EmployeeId { get; set; }
    public string EmployeeName { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public string PaymentType { get; set; } = string.Empty;
    public DateTime Date { get; set; }
}