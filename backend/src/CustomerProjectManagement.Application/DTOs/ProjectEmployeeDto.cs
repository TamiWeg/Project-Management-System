namespace CustomerProjectManagement.Application.DTOs;

public class ProjectEmployeeDto
{
    public int? Id { get; set; }
    public int? ProjectId { get; set; }
    public int EmployeeId { get; set; }
    public string? EmployeeName { get; set; }
    public decimal Hours { get; set; }
    public decimal? HourlyRate { get; set; }
    public string? Notes { get; set; }
}