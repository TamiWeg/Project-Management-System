using CustomerProjectManagement.Application.DTOs;
using Microsoft.AspNetCore.Http;

namespace CustomerProjectManagement.Application.Interfaces;

public interface IExpenseService
{
    Task<IEnumerable<ExpenseDto>> GetAllAsync();
    Task<ExpenseDto?> GetByIdAsync(int id);
    Task<IEnumerable<ExpenseDto>> SearchAsync(ExpenseFilterDto filter);
    Task<IEnumerable<ExpenseDto>> SmartSearchAsync(string searchTerm);
    Task<ExpenseDto> CreateAsync(CreateExpenseDto dto);
    Task<ExpenseDto?> UpdateAsync(int id, UpdateExpenseDto dto);
    Task<bool> DeleteAsync(int id);
    Task<ExpenseSummaryDto> GetMonthlySummaryAsync(int year, int month);
    Task<ExpenseSummaryDto> GetAnnualSummaryAsync(int year);
    Task<IEnumerable<AutomaticExpenseDto>> GetAutomaticExpensesAsync(int year, int month);
    Task<ExpenseAttachmentDto?> UploadAttachmentAsync(int expenseId, IFormFile file);
    Task<bool> DeleteAttachmentAsync(int attachmentId);
    Task<IEnumerable<string>> GetSearchSuggestionsAsync(string term);
}