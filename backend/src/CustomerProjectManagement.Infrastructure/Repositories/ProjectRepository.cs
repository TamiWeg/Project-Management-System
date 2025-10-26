using Microsoft.EntityFrameworkCore;
using CustomerProjectManagement.Domain.Entities;
using CustomerProjectManagement.Domain.Enums;
using CustomerProjectManagement.Domain.Interfaces;
using CustomerProjectManagement.Infrastructure.Data;

namespace CustomerProjectManagement.Infrastructure.Repositories;

public class ProjectRepository : IProjectRepository
{
    private readonly ApplicationDbContext _context;

    public ProjectRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<Project?> GetByIdAsync(int id)
    {
        return await _context.Projects
            .Include(p => p.Customer)
            .FirstOrDefaultAsync(p => p.Id == id && !p.IsDeleted);
    }

    public async Task<Project?> GetByIdWithDetailsAsync(int id)
    {
        return await _context.Projects
            .Include(p => p.Customer)
            .Include(p => p.ProjectEmployees)
                .ThenInclude(pe => pe.Employee)
                    .ThenInclude(e => e.SalaryRecords)
            .FirstOrDefaultAsync(p => p.Id == id && !p.IsDeleted);
    }

    public async Task<IEnumerable<Project>> GetAllAsync()
    {
        return await _context.Projects
            .Include(p => p.Customer)
            .Include(p => p.Payments)
            .Include(p => p.ProjectEmployees)
                .ThenInclude(pe => pe.Employee)
                    .ThenInclude(e => e.SalaryRecords)
            .Where(p => !p.IsDeleted)
            .OrderByDescending(p => p.Id)
            .ToListAsync();
    }

    public async Task<IEnumerable<Project>> SearchAsync(string? searchTerm, int? customerId, ProjectStatus? status, DateTime? fromDate, DateTime? toDate)
    {
        var query = _context.Projects
            .Include(p => p.Customer)
            .Include(p => p.ProjectEmployees)
                .ThenInclude(pe => pe.Employee)
                    .ThenInclude(e => e.SalaryRecords)
            .Where(p => !p.IsDeleted);

        if (!string.IsNullOrWhiteSpace(searchTerm))
        {
            query = query.Where(p => 
                p.ProjectName.Contains(searchTerm) ||
                (p.Description != null && p.Description.Contains(searchTerm)) ||
                (p.Customer != null && p.Customer.CustomerName.Contains(searchTerm)));
        }

        if (customerId.HasValue)
        {
            query = query.Where(p => p.CustomerId == customerId.Value);
        }

        if (status.HasValue)
        {
            query = query.Where(p => p.Status == status.Value);
        }

        if (fromDate.HasValue)
        {
            query = query.Where(p => p.CreationDate >= fromDate.Value);
        }

        if (toDate.HasValue)
        {
            query = query.Where(p => p.CreationDate <= toDate.Value);
        }

        return await query.OrderByDescending(p => p.Id).ToListAsync();
    }

    public async Task<Project> CreateAsync(Project project)
    {
        project.IsDeleted = false;
        
        _context.Projects.Add(project);
        await _context.SaveChangesAsync();
        
        return await GetByIdWithDetailsAsync(project.Id) ?? project;
    }

    public async Task<Project> UpdateAsync(Project project)
    {
        _context.Projects.Update(project);
        await _context.SaveChangesAsync();
        
        return await GetByIdWithDetailsAsync(project.Id) ?? project;
    }

    public async Task DeleteAsync(int id)
    {
        var project = await _context.Projects.FirstOrDefaultAsync(p => p.Id == id && !p.IsDeleted);
        if (project == null)
        {
            throw new InvalidOperationException($"Project with id {id} not found");
        }

        project.IsDeleted = true;
        await _context.SaveChangesAsync();
    }

    public async Task UpdateWorkTeamAsync(int projectId, List<ProjectEmployee> workTeam)
    {
        var project = await _context.Projects
            .Include(p => p.ProjectEmployees)
            .FirstOrDefaultAsync(p => p.Id == projectId && !p.IsDeleted);

        if (project == null)
        {
            throw new InvalidOperationException($"Project with id {projectId} not found");
        }

        // Remove existing team members
        _context.ProjectEmployees.RemoveRange(project.ProjectEmployees);

        // Add new team members
        foreach (var member in workTeam)
        {
            member.ProjectId = projectId;
            _context.ProjectEmployees.Add(member);
        }

        await _context.SaveChangesAsync();
    }
}