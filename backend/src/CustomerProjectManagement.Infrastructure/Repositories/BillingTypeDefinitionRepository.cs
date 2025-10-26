using Microsoft.EntityFrameworkCore;
using CustomerProjectManagement.Domain.Entities;
using CustomerProjectManagement.Domain.Repositories;
using CustomerProjectManagement.Infrastructure.Data;

namespace CustomerProjectManagement.Infrastructure.Repositories;

public class BillingTypeDefinitionRepository : IBillingTypeDefinitionRepository
{
    private readonly ApplicationDbContext _context;

    public BillingTypeDefinitionRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<BillingTypeDefinition>> GetAllAsync()
    {
        return await _context.BillingTypeDefinitions
            .OrderBy(b => b.Name)
            .ToListAsync();
    }

    public async Task<IEnumerable<BillingTypeDefinition>> GetActiveAsync()
    {
        return await _context.BillingTypeDefinitions
            .Where(b => b.IsActive)
            .OrderBy(b => b.Name)
            .ToListAsync();
    }

    public async Task<BillingTypeDefinition?> GetByIdAsync(int id)
    {
        return await _context.BillingTypeDefinitions
            .FirstOrDefaultAsync(b => b.Id == id);
    }

    public async Task<BillingTypeDefinition?> GetByNameAsync(string name)
    {
        return await _context.BillingTypeDefinitions
            .FirstOrDefaultAsync(b => b.Name == name);
    }

    public async Task<BillingTypeDefinition> AddAsync(BillingTypeDefinition entity)
    {
        entity.CreatedAt = DateTime.UtcNow;
        _context.BillingTypeDefinitions.Add(entity);
        await _context.SaveChangesAsync();
        return entity;
    }

    public async Task<BillingTypeDefinition> UpdateAsync(BillingTypeDefinition entity)
    {
        entity.UpdatedAt = DateTime.UtcNow;
        _context.BillingTypeDefinitions.Update(entity);
        await _context.SaveChangesAsync();
        return entity;
    }

    public async Task DeleteAsync(int id)
    {
        var entity = await _context.BillingTypeDefinitions.FindAsync(id);
        if (entity != null)
        {
            entity.IsDeleted = true;
            entity.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
        }
    }

    public async Task<bool> ExistsAsync(int id)
    {
        return await _context.BillingTypeDefinitions
            .AnyAsync(b => b.Id == id);
    }

    public async Task<bool> NameExistsAsync(string name, int? excludeId = null)
    {
        var query = _context.BillingTypeDefinitions.Where(b => b.Name == name);

        if (excludeId.HasValue)
        {
            query = query.Where(b => b.Id != excludeId.Value);
        }

        return await query.AnyAsync();
    }
}