using CustomerProjectManagement.Domain.Enums;

namespace CustomerProjectManagement.Application.DTOs;

public class ProjectProfitabilityReportDto
{
    public List<ProjectProfitabilityDto> Projects { get; set; } = new();
    public ProfitabilitySummary Summary { get; set; } = new();
    public List<MonthlyProfitabilityDto> MonthlyBreakdown { get; set; } = new();
    public DateTime GeneratedAt { get; set; }
    public DateRangeDto DateRange { get; set; } = null!;
}

public class ProjectProfitabilityDto
{
    public int ProjectId { get; set; }
    public string ProjectName { get; set; } = string.Empty;
    public string? CustomerName { get; set; }
    public ProjectStatus Status { get; set; }
    public DateTime CreationDate { get; set; }

    public decimal TotalRevenue { get; set; }
    public decimal ReceivedRevenue { get; set; }
    public decimal PendingRevenue { get; set; }

    public decimal DirectCosts { get; set; }
    public decimal EmployeeCosts { get; set; }
    public decimal OtherCosts { get; set; }
    public decimal TotalCosts { get; set; }

    public decimal GrossProfit { get; set; }
    public decimal NetProfit { get; set; }
    public decimal ProfitMargin { get; set; }
    public decimal ROI { get; set; }

    public int EmployeeCount { get; set; }
    public decimal AverageEmployeeCostPerHour { get; set; }
    public int TotalHoursWorked { get; set; }

    public List<EmployeeAllocationDto> EmployeeAllocations { get; set; } = new();
    public List<MonthlyProfitabilityDto> MonthlyData { get; set; } = new();
}

public class EmployeeAllocationDto
{
    public int EmployeeId { get; set; }
    public string EmployeeName { get; set; } = string.Empty;
    public string Position { get; set; } = string.Empty;
    public decimal HourlyRate { get; set; }
    public int HoursWorked { get; set; }
    public decimal TotalCost { get; set; }
    public decimal PercentageOfProjectCost { get; set; }
}

public class MonthlyProfitabilityDto
{
    public string Month { get; set; } = string.Empty;
    public int Year { get; set; }
    public decimal Revenue { get; set; }
    public decimal Costs { get; set; }
    public decimal Profit { get; set; }
    public decimal ProfitMargin { get; set; }
    public int ActiveProjects { get; set; }
}

public class ProfitabilitySummary
{
    public int TotalProjects { get; set; }
    public int ProfitableProjects { get; set; }
    public int LossProjects { get; set; }
    public int BreakEvenProjects { get; set; }

    public decimal TotalRevenue { get; set; }
    public decimal TotalCosts { get; set; }
    public decimal TotalProfit { get; set; }
    public decimal AverageProfitMargin { get; set; }
    public decimal AverageROI { get; set; }

    public ProjectProfitabilityDto? MostProfitableProject { get; set; }
    public ProjectProfitabilityDto? LeastProfitableProject { get; set; }
    public ProjectProfitabilityDto? HighestRevenueProject { get; set; }
    public ProjectProfitabilityDto? HighestCostProject { get; set; }
}