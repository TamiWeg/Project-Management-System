using CustomerProjectManagement.Application.DTOs;
using CustomerProjectManagement.Application.Interfaces;
using CustomerProjectManagement.Domain.Entities;
using CustomerProjectManagement.Domain.Enums;
using CustomerProjectManagement.Domain.Interfaces;

namespace CustomerProjectManagement.Application.Services;

public class ProjectService : IProjectService
{
    private readonly IProjectRepository _repository;

    public ProjectService(IProjectRepository repository)
    {
        _repository = repository;
    }

    public async Task<IEnumerable<ProjectDto>> GetAllAsync()
    {
        var projects = await _repository.GetAllAsync();
        return projects.Select(MapToDto);
    }

    public async Task<ProjectDto?> GetByIdAsync(int id)
    {
        var project = await _repository.GetByIdWithDetailsAsync(id);
        return project != null ? MapToDto(project) : null;
    }

    public async Task<IEnumerable<ProjectDto>> SearchAsync(ProjectFilterDto filter)
    {
        var projects = await _repository.SearchAsync(
            filter.SearchTerm,
            filter.CustomerId,
            filter.Status,
            filter.FromDate,
            filter.ToDate
        );
        return projects.Select(MapToDto);
    }

    public async Task<ProjectDto> CreateAsync(CreateProjectDto dto)
    {
        var project = new Project
        {
            ProjectName = dto.ProjectName,
            CustomerId = dto.CustomerId,
            CreationDate = dto.CreationDate,
            Description = dto.Description,
            Status = dto.Status,
            ClosingAmount = dto.ClosingAmount,
            ClosingDate = dto.ClosingDate,
            ClosingComments = dto.ClosingComments,
            QuoteAmount = dto.QuoteAmount
        };

        // Add work team if provided
        if (dto.WorkTeam != null && dto.WorkTeam.Any())
        {
            project.ProjectEmployees = dto.WorkTeam.Select(m => new ProjectEmployee
            {
                EmployeeId = m.EmployeeId,
                Hours = m.Hours,
                HourlyRate = m.HourlyRate,
                Notes = m.Notes
            }).ToList();
        }

        var createdProject = await _repository.CreateAsync(project);
        return MapToDto(createdProject);
    }

    public async Task<ProjectDto> UpdateAsync(int id, UpdateProjectDto dto)
    {
        var project = await _repository.GetByIdAsync(id);
        if (project == null)
        {
            throw new InvalidOperationException($"Project with id {id} not found");
        }

        project.ProjectName = dto.ProjectName;
        project.CustomerId = dto.CustomerId;
        project.CreationDate = dto.CreationDate;
        project.Description = dto.Description;
        project.Status = dto.Status;
        project.ClosingAmount = dto.ClosingAmount;
        project.ClosingDate = dto.ClosingDate;
        project.ClosingComments = dto.ClosingComments;
        project.QuoteAmount = dto.QuoteAmount;

        var updatedProject = await _repository.UpdateAsync(project);

        // Update work team if provided
        if (dto.WorkTeam != null)
        {
            var workTeam = dto.WorkTeam.Select(m => new ProjectEmployee
            {
                EmployeeId = m.EmployeeId,
                Hours = m.Hours,
                HourlyRate = m.HourlyRate,
                Notes = m.Notes
            }).ToList();

            await _repository.UpdateWorkTeamAsync(id, workTeam);
            updatedProject = await _repository.GetByIdWithDetailsAsync(id) ?? updatedProject;
        }

        return MapToDto(updatedProject);
    }

    public async Task DeleteAsync(int id)
    {
        await _repository.DeleteAsync(id);
    }

    public async Task<ProjectDto> UpdateWorkTeamAsync(int projectId, List<ProjectEmployeeDto> workTeam)
    {
        var projectEmployees = workTeam.Select(m => new ProjectEmployee
        {
            EmployeeId = m.EmployeeId,
            Hours = m.Hours,
            HourlyRate = m.HourlyRate,
            Notes = m.Notes
        }).ToList();

        await _repository.UpdateWorkTeamAsync(projectId, projectEmployees);
        
        var project = await _repository.GetByIdWithDetailsAsync(projectId);
        if (project == null)
        {
            throw new InvalidOperationException($"Project with id {projectId} not found");
        }
        
        return MapToDto(project);
    }

    public async Task<(decimal cost, decimal profitability)> CalculateCostAsync(int projectId)
    {
        var project = await _repository.GetByIdWithDetailsAsync(projectId);
        if (project == null)
        {
            throw new InvalidOperationException($"Project with id {projectId} not found");
        }

        decimal totalCost = 0;

        foreach (var projectEmployee in project.ProjectEmployees)
        {
            decimal hourlyRate = projectEmployee.HourlyRate ?? 
                projectEmployee.Employee?.GetCurrentHourlyWage() ?? 0;
            
            totalCost += projectEmployee.Hours * hourlyRate;
        }

        decimal profitability = 0;
        if (project.ClosingAmount.HasValue && totalCost > 0)
        {
            profitability = project.ClosingAmount.Value - totalCost;
        }

        return (totalCost, profitability);
    }

    private ProjectDto MapToDto(Project project)
    {
        var dto = new ProjectDto
        {
            Id = project.Id,
            ProjectName = project.ProjectName,
            CustomerId = project.CustomerId,
            CustomerName = project.Customer?.CustomerName,
            CreationDate = project.CreationDate,
            Description = project.Description,
            Status = project.Status,
            StatusDisplay = GetStatusDisplay(project.Status),
            ClosingAmount = project.ClosingAmount,
            ClosingDate = project.ClosingDate,
            ClosingComments = project.ClosingComments,
            QuoteAmount = project.QuoteAmount,
            WorkTeam = project.ProjectEmployees?.Select(pe => new ProjectEmployeeDto
            {
                Id = pe.Id,
                ProjectId = pe.ProjectId,
                EmployeeId = pe.EmployeeId,
                EmployeeName = pe.Employee?.EmployeeName,
                Hours = pe.Hours,
                HourlyRate = pe.HourlyRate,
                Notes = pe.Notes
            }).ToList() ?? new List<ProjectEmployeeDto>()
        };

        // Calculate totals
        dto.TotalHours = dto.WorkTeam.Sum(m => m.Hours);
        
        decimal totalCost = 0;
        if (project.ProjectEmployees != null)
        {
            foreach (var member in project.ProjectEmployees)
            {
                decimal hourlyRate = member.HourlyRate ?? 
                    member.Employee?.GetCurrentHourlyWage() ?? 0;
                totalCost += member.Hours * hourlyRate;
            }
        }
        dto.EstimatedCost = totalCost;

        if (project.ClosingAmount.HasValue && totalCost > 0)
        {
            dto.EstimatedProfitability = project.ClosingAmount.Value - totalCost;
        }

        return dto;
    }

    private string GetStatusDisplay(ProjectStatus status)
    {
        return status switch
        {
            ProjectStatus.InitialMeeting => "פגישה ראשונית",
            ProjectStatus.Specification => "אפיון",
            ProjectStatus.Quote => "הצעת מחיר",
            ProjectStatus.ClientApproval => "אישור לקוח",
            ProjectStatus.Development => "פיתוח",
            ProjectStatus.Delivery => "מסירה",
            ProjectStatus.Completed => "הושלם",
            ProjectStatus.Cancelled => "בוטל",
            _ => status.ToString()
        };
    }
}