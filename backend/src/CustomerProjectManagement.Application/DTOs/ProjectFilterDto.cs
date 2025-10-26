using CustomerProjectManagement.Domain.Enums;

namespace CustomerProjectManagement.Application.DTOs;

public class ProjectFilterDto
{
    public string? SearchTerm { get; set; }
    public int? CustomerId { get; set; }
    public ProjectStatus? Status { get; set; }
    public DateTime? FromDate { get; set; }
    public DateTime? ToDate { get; set; }
}