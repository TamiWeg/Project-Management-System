using CustomerProjectManagement.Application.DTOs;

namespace CustomerProjectManagement.Application.Interfaces;

public interface IProjectService
{
    Task<IEnumerable<ProjectDto>> GetAllAsync();
    Task<ProjectDto?> GetByIdAsync(int id);
    Task<IEnumerable<ProjectDto>> SearchAsync(ProjectFilterDto filter);
    Task<ProjectDto> CreateAsync(CreateProjectDto dto);
    Task<ProjectDto> UpdateAsync(int id, UpdateProjectDto dto);
    Task DeleteAsync(int id);
    Task<ProjectDto> UpdateWorkTeamAsync(int projectId, List<ProjectEmployeeDto> workTeam);
    Task<(decimal cost, decimal profitability)> CalculateCostAsync(int projectId);
}