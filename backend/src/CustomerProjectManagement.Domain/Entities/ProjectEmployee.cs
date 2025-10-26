namespace CustomerProjectManagement.Domain.Entities;

public class ProjectEmployee
{
    public int Id { get; set; }
    public int ProjectId { get; set; }
    public int EmployeeId { get; set; }
    public decimal Hours { get; set; }
    public decimal? HourlyRate { get; set; }
    public string? Notes { get; set; }

    // Navigation properties
    public virtual Project Project { get; set; } = null!;
    public virtual Employee Employee { get; set; } = null!;
}