using Microsoft.EntityFrameworkCore;
using CustomerProjectManagement.Domain.Entities;
using CustomerProjectManagement.Domain.Enums;
using CustomerProjectManagement.Domain.Interfaces;
using CustomerProjectManagement.Infrastructure.Data;

namespace CustomerProjectManagement.Infrastructure.Repositories;

public class MonthlyChargeRepository : IMonthlyChargeRepository
{
    private readonly ApplicationDbContext _context;

    public MonthlyChargeRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<MonthlyCharge?> GetByIdAsync(int id)
    {
        return await _context.MonthlyCharges
            .Include(mc => mc.Project)
            .FirstOrDefaultAsync(mc => mc.Id == id && !mc.IsDeleted);
    }

    public async Task<List<MonthlyCharge>> GetByProjectIdAsync(int projectId)
    {
        return await _context.MonthlyCharges
            .Where(mc => mc.ProjectId == projectId && !mc.IsDeleted)
            .OrderBy(mc => mc.BillingStartDate)
            .ToListAsync();
    }

    public async Task<List<MonthlyCharge>> GetActiveChargesByProjectIdAsync(int projectId)
    {
        var currentDate = DateTime.Now;
        return await _context.MonthlyCharges
            .Where(mc => mc.ProjectId == projectId && 
                        !mc.IsDeleted &&
                        mc.Status == MonthlyChargeStatus.Active &&
                        mc.BillingStartDate <= currentDate &&
                        (mc.BillingEndDate == null || mc.BillingEndDate >= currentDate))
            .OrderBy(mc => mc.BillingStartDate)
            .ToListAsync();
    }

    public async Task<List<MonthlyCharge>> GetChargesByStatusAsync(int projectId, MonthlyChargeStatus status)
    {
        return await _context.MonthlyCharges
            .Where(mc => mc.ProjectId == projectId && 
                        !mc.IsDeleted &&
                        mc.Status == status)
            .OrderBy(mc => mc.BillingStartDate)
            .ToListAsync();
    }

    public async Task<MonthlyCharge> CreateAsync(MonthlyCharge monthlyCharge)
    {
        monthlyCharge.CreatedAt = DateTime.Now;
        _context.MonthlyCharges.Add(monthlyCharge);
        await _context.SaveChangesAsync();
        return monthlyCharge;
    }

    public async Task<MonthlyCharge> UpdateAsync(MonthlyCharge monthlyCharge)
    {
        monthlyCharge.UpdatedAt = DateTime.Now;
        _context.MonthlyCharges.Update(monthlyCharge);
        await _context.SaveChangesAsync();
        return monthlyCharge;
    }

    public async Task DeleteAsync(int id)
    {
        var monthlyCharge = await _context.MonthlyCharges.FindAsync(id);
        if (monthlyCharge != null)
        {
            monthlyCharge.IsDeleted = true;
            monthlyCharge.UpdatedAt = DateTime.Now;
            await _context.SaveChangesAsync();
        }
    }

    public async Task UpdateExpiredChargesStatusAsync()
    {
        var currentDate = DateTime.Now;
        var expiredCharges = await _context.MonthlyCharges
            .Where(mc => !mc.IsDeleted &&
                        mc.Status == MonthlyChargeStatus.Active &&
                        mc.BillingEndDate != null &&
                        mc.BillingEndDate < currentDate)
            .ToListAsync();

        foreach (var charge in expiredCharges)
        {
            charge.Status = MonthlyChargeStatus.Inactive;
            charge.UpdatedAt = DateTime.Now;
        }

        if (expiredCharges.Any())
        {
            await _context.SaveChangesAsync();
        }
    }

    public async Task<bool> ExistsAsync(int id)
    {
        return await _context.MonthlyCharges
            .AnyAsync(mc => mc.Id == id && !mc.IsDeleted);
    }
}