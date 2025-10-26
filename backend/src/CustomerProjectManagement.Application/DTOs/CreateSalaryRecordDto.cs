using CustomerProjectManagement.Domain.Enums;

namespace CustomerProjectManagement.Application.DTOs;

public class CreateSalaryRecordDto
{
    public int EmployeeId { get; set; }
    public PaymentType PaymentType { get; set; }
    public decimal Amount { get; set; }
    public DateTime StartDate { get; set; }
    public string? Comments { get; set; }
}