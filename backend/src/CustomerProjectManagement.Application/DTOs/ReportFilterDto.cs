namespace CustomerProjectManagement.Application.DTOs;

public class ReportFilterDto
{
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public List<int>? ProjectIds { get; set; }
    public List<int>? CustomerIds { get; set; }
    public List<int>? EmployeeIds { get; set; }
    public string? GroupBy { get; set; } // month, quarter, year
    public bool IncludeDeleted { get; set; } = false;
}

public class DateRangeDto
{
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
}