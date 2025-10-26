using Microsoft.EntityFrameworkCore;
using CustomerProjectManagement.Domain.Entities;
using CustomerProjectManagement.Domain.Enums;
using CustomerProjectManagement.Domain.Interfaces;
using CustomerProjectManagement.Infrastructure.Data;

namespace CustomerProjectManagement.Infrastructure.Repositories;

public class ExpenseRepository : IExpenseRepository
{
    private readonly ApplicationDbContext _context;

    public ExpenseRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<Expense>> GetAllAsync()
    {
        return await _context.Expenses
            .Include(e => e.Project)
            .Include(e => e.Employee)
            .Include(e => e.Attachments)
            .Where(e => !e.IsDeleted)
            .OrderByDescending(e => e.ExpenseDate)
            .ToListAsync();
    }

    public async Task<Expense?> GetByIdAsync(int id)
    {
        return await _context.Expenses
            .Include(e => e.Project)
            .Include(e => e.Employee)
            .Include(e => e.Attachments)
            .FirstOrDefaultAsync(e => e.Id == id && !e.IsDeleted);
    }

    public async Task<IEnumerable<Expense>> GetByDateRangeAsync(DateTime startDate, DateTime endDate)
    {
        return await _context.Expenses
            .Include(e => e.Project)
            .Include(e => e.Employee)
            .Include(e => e.Attachments)
            .Where(e => !e.IsDeleted && e.ExpenseDate >= startDate && e.ExpenseDate <= endDate)
            .OrderByDescending(e => e.ExpenseDate)
            .ToListAsync();
    }

    public async Task<IEnumerable<Expense>> GetByTypeAsync(ExpenseType type)
    {
        return await _context.Expenses
            .Include(e => e.Project)
            .Include(e => e.Employee)
            .Include(e => e.Attachments)
            .Where(e => !e.IsDeleted && e.ExpenseType == type)
            .OrderByDescending(e => e.ExpenseDate)
            .ToListAsync();
    }

    public async Task<IEnumerable<Expense>> SearchAsync(string searchTerm)
    {
        var term = searchTerm.ToLower();
        return await _context.Expenses
            .Include(e => e.Project)
            .Include(e => e.Employee)
            .Include(e => e.Attachments)
            .Where(e => !e.IsDeleted &&
                (e.Description.ToLower().Contains(term) ||
                 (e.Comments != null && e.Comments.ToLower().Contains(term)) ||
                 (e.OtherExpenseType != null && e.OtherExpenseType.ToLower().Contains(term))))
            .OrderByDescending(e => e.ExpenseDate)
            .ToListAsync();
    }

    public async Task<Expense> CreateAsync(Expense expense)
    {
        _context.Expenses.Add(expense);
        await _context.SaveChangesAsync();
        return expense;
    }

    public async Task<Expense> UpdateAsync(Expense expense)
    {
        _context.Expenses.Update(expense);
        await _context.SaveChangesAsync();
        return expense;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var expense = await _context.Expenses.FindAsync(id);
        if (expense == null)
            return false;

        expense.IsDeleted = true;
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<Dictionary<ExpenseType, decimal>> GetMonthlySummaryAsync(int year, int month)
    {
        var startDate = new DateTime(year, month, 1);
        var endDate = startDate.AddMonths(1).AddDays(-1);

        var summary = await _context.Expenses
            .Where(e => !e.IsDeleted && e.ExpenseDate >= startDate && e.ExpenseDate <= endDate)
            .GroupBy(e => e.ExpenseType)
            .Select(g => new { Type = g.Key, Total = g.Sum(e => e.Amount) })
            .ToDictionaryAsync(x => x.Type, x => x.Total);

        return summary;
    }

    public async Task<Dictionary<ExpenseType, decimal>> GetAnnualSummaryAsync(int year)
    {
        var startDate = new DateTime(year, 1, 1);
        var endDate = new DateTime(year, 12, 31);

        var summary = await _context.Expenses
            .Where(e => !e.IsDeleted && e.ExpenseDate >= startDate && e.ExpenseDate <= endDate)
            .GroupBy(e => e.ExpenseType)
            .Select(g => new { Type = g.Key, Total = g.Sum(e => e.Amount) })
            .ToDictionaryAsync(x => x.Type, x => x.Total);

        return summary;
    }

    public async Task<IEnumerable<Expense>> GetByProjectIdAsync(int projectId)
    {
        return await _context.Expenses
            .Include(e => e.Project)
            .Include(e => e.Employee)
            .Include(e => e.Attachments)
            .Where(e => !e.IsDeleted && e.ProjectId == projectId)
            .OrderByDescending(e => e.ExpenseDate)
            .ToListAsync();
    }

    public async Task<ExpenseAttachment> AddAttachmentAsync(ExpenseAttachment attachment)
    {
        _context.ExpenseAttachments.Add(attachment);
        await _context.SaveChangesAsync();
        return attachment;
    }

    public async Task<bool> DeleteAttachmentAsync(int attachmentId)
    {
        var attachment = await _context.ExpenseAttachments.FindAsync(attachmentId);
        if (attachment == null)
            return false;

        _context.ExpenseAttachments.Remove(attachment);
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<ExpenseAttachment?> GetAttachmentByIdAsync(int attachmentId)
    {
        return await _context.ExpenseAttachments.FindAsync(attachmentId);
    }
}