using CustomerProjectManagement.Domain.Entities;
using CustomerProjectManagement.Domain.Enums;

namespace CustomerProjectManagement.Domain.Interfaces;

public interface IProjectRepository
{
    Task<Project?> GetByIdAsync(int id);
    Task<IEnumerable<Project>> GetAllAsync();
    Task<IEnumerable<Project>> SearchAsync(string? searchTerm, int? customerId, ProjectStatus? status, DateTime? fromDate, DateTime? toDate);
    Task<Project> CreateAsync(Project project);
    Task<Project> UpdateAsync(Project project);
    Task DeleteAsync(int id);
    Task<Project?> GetByIdWithDetailsAsync(int id);
    Task UpdateWorkTeamAsync(int projectId, List<ProjectEmployee> workTeam);
}