using CustomerProjectManagement.Domain.Entities;
using CustomerProjectManagement.Domain.Enums;

namespace CustomerProjectManagement.Domain.Interfaces;

public interface IExpenseRepository
{
    Task<IEnumerable<Expense>> GetAllAsync();
    Task<Expense?> GetByIdAsync(int id);
    Task<IEnumerable<Expense>> GetByDateRangeAsync(DateTime startDate, DateTime endDate);
    Task<IEnumerable<Expense>> GetByTypeAsync(ExpenseType type);
    Task<IEnumerable<Expense>> SearchAsync(string searchTerm);
    Task<Expense> CreateAsync(Expense expense);
    Task<Expense> UpdateAsync(Expense expense);
    Task<bool> DeleteAsync(int id);
    Task<Dictionary<ExpenseType, decimal>> GetMonthlySummaryAsync(int year, int month);
    Task<Dictionary<ExpenseType, decimal>> GetAnnualSummaryAsync(int year);
    Task<IEnumerable<Expense>> GetByProjectIdAsync(int projectId);
    Task<ExpenseAttachment> AddAttachmentAsync(ExpenseAttachment attachment);
    Task<bool> DeleteAttachmentAsync(int attachmentId);
    Task<ExpenseAttachment?> GetAttachmentByIdAsync(int attachmentId);
}