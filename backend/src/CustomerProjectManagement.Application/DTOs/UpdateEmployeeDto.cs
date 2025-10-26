using CustomerProjectManagement.Domain.Enums;

namespace CustomerProjectManagement.Application.DTOs;

public class UpdateEmployeeDto
{
    public string EmployeeName { get; set; } = string.Empty;
    public string? Position { get; set; }
    public string? Email { get; set; }
    public string? Phone { get; set; }
    public string? Address { get; set; }
    public DateTime StartDate { get; set; }
    public EmployeeStatus Status { get; set; }
}