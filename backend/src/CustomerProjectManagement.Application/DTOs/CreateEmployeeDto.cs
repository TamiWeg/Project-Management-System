using CustomerProjectManagement.Domain.Enums;

namespace CustomerProjectManagement.Application.DTOs;

public class CreateEmployeeDto
{
    public string EmployeeName { get; set; } = string.Empty;
    public string? Position { get; set; }
    public string? Email { get; set; }
    public string? Phone { get; set; }
    public string? Address { get; set; }
    public DateTime StartDate { get; set; }
    public EmployeeStatus Status { get; set; } = EmployeeStatus.Active;
    
    // Initial Salary (optional)
    public PaymentType? PaymentType { get; set; }
    public decimal? Amount { get; set; }
    public string? SalaryComments { get; set; }
}