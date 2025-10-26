using CustomerProjectManagement.Domain.Enums;

namespace CustomerProjectManagement.Application.DTOs;

public class CreateProjectDto
{
    public string ProjectName { get; set; } = string.Empty;
    public int? CustomerId { get; set; }
    public DateTime CreationDate { get; set; }
    public string? Description { get; set; }
    public ProjectStatus Status { get; set; }
    public decimal? ClosingAmount { get; set; }
    public DateTime? ClosingDate { get; set; }
    public string? ClosingComments { get; set; }
    public decimal? QuoteAmount { get; set; }
    public List<ProjectEmployeeDto>? WorkTeam { get; set; }
}