using CustomerProjectManagement.Domain.Enums;

namespace CustomerProjectManagement.Application.DTOs;

public class ProjectDto
{
    public int Id { get; set; }
    public string ProjectName { get; set; } = string.Empty;
    public int? CustomerId { get; set; }
    public string? CustomerName { get; set; }
    public DateTime CreationDate { get; set; }
    public string? Description { get; set; }
    public ProjectStatus Status { get; set; }
    public string StatusDisplay { get; set; } = string.Empty;
    public decimal? ClosingAmount { get; set; }
    public DateTime? ClosingDate { get; set; }
    public string? ClosingComments { get; set; }
    public decimal? QuoteAmount { get; set; }
    public decimal? TotalHours { get; set; }
    public decimal? EstimatedCost { get; set; }
    public decimal? EstimatedProfitability { get; set; }
    public List<ProjectEmployeeDto> WorkTeam { get; set; } = new();
}