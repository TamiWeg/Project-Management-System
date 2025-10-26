using CustomerProjectManagement.Domain.Enums;

namespace CustomerProjectManagement.Application.DTOs;

public class EmployeeFilterDto
{
    public string? SearchTerm { get; set; }
    public EmployeeStatus? Status { get; set; }
    public PaymentType? PaymentType { get; set; }
}