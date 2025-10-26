using System.Text.RegularExpressions;
using CustomerProjectManagement.Application.DTOs;
using CustomerProjectManagement.Application.Interfaces;
using CustomerProjectManagement.Domain.Entities;
using CustomerProjectManagement.Domain.Enums;
using CustomerProjectManagement.Domain.Interfaces;
using Microsoft.AspNetCore.Http;

namespace CustomerProjectManagement.Application.Services;

public class ExpenseService : IExpenseService
{
    private readonly IExpenseRepository _expenseRepository;
    private readonly IEmployeeRepository _employeeRepository;
    private readonly IProjectRepository _projectRepository;

    public ExpenseService(
        IExpenseRepository expenseRepository,
        IEmployeeRepository employeeRepository,
        IProjectRepository projectRepository)
    {
        _expenseRepository = expenseRepository;
        _employeeRepository = employeeRepository;
        _projectRepository = projectRepository;
    }

    public async Task<IEnumerable<ExpenseDto>> GetAllAsync()
    {
        var expenses = await _expenseRepository.GetAllAsync();
        return expenses.Select(MapToDto);
    }

    public async Task<ExpenseDto?> GetByIdAsync(int id)
    {
        var expense = await _expenseRepository.GetByIdAsync(id);
        return expense != null ? MapToDto(expense) : null;
    }

    public async Task<IEnumerable<ExpenseDto>> SearchAsync(ExpenseFilterDto filter)
    {
        var expenses = await _expenseRepository.GetAllAsync();

        if (!string.IsNullOrWhiteSpace(filter.SearchTerm))
        {
            expenses = expenses.Where(e =>
                e.Description.Contains(filter.SearchTerm, StringComparison.OrdinalIgnoreCase) ||
                (e.Comments != null && e.Comments.Contains(filter.SearchTerm, StringComparison.OrdinalIgnoreCase)));
        }

        if (filter.StartDate.HasValue)
            expenses = expenses.Where(e => e.ExpenseDate >= filter.StartDate.Value);

        if (filter.EndDate.HasValue)
            expenses = expenses.Where(e => e.ExpenseDate <= filter.EndDate.Value);

        if (filter.ExpenseType.HasValue)
            expenses = expenses.Where(e => e.ExpenseType == filter.ExpenseType.Value);

        if (filter.MinAmount.HasValue)
            expenses = expenses.Where(e => e.Amount >= filter.MinAmount.Value);

        if (filter.MaxAmount.HasValue)
            expenses = expenses.Where(e => e.Amount <= filter.MaxAmount.Value);

        if (filter.ProjectId.HasValue)
            expenses = expenses.Where(e => e.ProjectId == filter.ProjectId.Value);

        if (!filter.IncludeAutomatic)
            expenses = expenses.Where(e => !e.IsAutomatic);

        return expenses.Select(MapToDto);
    }

    public async Task<IEnumerable<ExpenseDto>> SmartSearchAsync(string searchTerm)
    {
        var filter = ParseSmartSearch(searchTerm);
        return await SearchAsync(filter);
    }

    private ExpenseFilterDto ParseSmartSearch(string searchTerm)
    {
        var filter = new ExpenseFilterDto();
        var term = searchTerm.ToLower();

        // Parse amount patterns
        var amountPatterns = new (string pattern, Action<Match> action)[]
        {
            (@"over\s+(\d+)", (Match m) => { filter.MinAmount = decimal.Parse(m.Groups[1].Value); }),
            (@"above\s+(\d+)", (Match m) => { filter.MinAmount = decimal.Parse(m.Groups[1].Value); }),
            (@"less\s+than\s+(\d+)", (Match m) => { filter.MaxAmount = decimal.Parse(m.Groups[1].Value); }),
            (@"under\s+(\d+)", (Match m) => { filter.MaxAmount = decimal.Parse(m.Groups[1].Value); }),
            (@"between\s+(\d+)\s*-\s*(\d+)", (Match m) => {
                filter.MinAmount = decimal.Parse(m.Groups[1].Value);
                filter.MaxAmount = decimal.Parse(m.Groups[2].Value);
            })
        };

        foreach (var item in amountPatterns)
        {
            var match = Regex.Match(term, item.pattern);
            if (match.Success)
            {
                item.action(match);
                term = Regex.Replace(term, item.pattern, "").Trim();
                break;
            }
        }

        // Parse date patterns
        var today = DateTime.Today;
        if (term.Contains("this month"))
        {
            filter.StartDate = new DateTime(today.Year, today.Month, 1);
            filter.EndDate = filter.StartDate.Value.AddMonths(1).AddDays(-1);
            term = term.Replace("this month", "").Trim();
        }
        else if (term.Contains("last month"))
        {
            var lastMonth = today.AddMonths(-1);
            filter.StartDate = new DateTime(lastMonth.Year, lastMonth.Month, 1);
            filter.EndDate = filter.StartDate.Value.AddMonths(1).AddDays(-1);
            term = term.Replace("last month", "").Trim();
        }
        else if (term.Contains("this week"))
        {
            var startOfWeek = today.AddDays(-(int)today.DayOfWeek);
            filter.StartDate = startOfWeek;
            filter.EndDate = startOfWeek.AddDays(6);
            term = term.Replace("this week", "").Trim();
        }
        else if (term.Contains("last week"))
        {
            var startOfLastWeek = today.AddDays(-(int)today.DayOfWeek - 7);
            filter.StartDate = startOfLastWeek;
            filter.EndDate = startOfLastWeek.AddDays(6);
            term = term.Replace("last week", "").Trim();
        }
        else if (Regex.IsMatch(term, @"\b\d{4}\b"))
        {
            var yearMatch = Regex.Match(term, @"\b(\d{4})\b");
            if (yearMatch.Success)
            {
                var year = int.Parse(yearMatch.Groups[1].Value);
                filter.StartDate = new DateTime(year, 1, 1);
                filter.EndDate = new DateTime(year, 12, 31);
                term = Regex.Replace(term, @"\b\d{4}\b", "").Trim();
            }
        }

        // Parse expense type
        var expenseTypes = Enum.GetValues<ExpenseType>()
            .Select(e => new { Value = e, Name = e.ToString().ToLower() });

        foreach (var expenseType in expenseTypes)
        {
            if (term.Contains(expenseType.Name))
            {
                filter.ExpenseType = expenseType.Value;
                term = term.Replace(expenseType.Name, "").Trim();
                break;
            }
        }

        // Remaining term is used as general search
        if (!string.IsNullOrWhiteSpace(term))
        {
            filter.SearchTerm = term;
        }

        return filter;
    }

    public async Task<ExpenseDto> CreateAsync(CreateExpenseDto dto)
    {
        var expense = new Expense
        {
            ExpenseDate = dto.ExpenseDate,
            ExpenseType = dto.ExpenseType,
            OtherExpenseType = dto.OtherExpenseType,
            Description = dto.Description,
            Amount = dto.Amount,
            Comments = dto.Comments,
            ProjectId = dto.ProjectId,
            CreatedAt = DateTime.UtcNow
        };

        var created = await _expenseRepository.CreateAsync(expense);
        return MapToDto(created);
    }

    public async Task<ExpenseDto?> UpdateAsync(int id, UpdateExpenseDto dto)
    {
        var expense = await _expenseRepository.GetByIdAsync(id);
        if (expense == null || expense.IsAutomatic)
            return null;

        expense.ExpenseDate = dto.ExpenseDate;
        expense.ExpenseType = dto.ExpenseType;
        expense.OtherExpenseType = dto.OtherExpenseType;
        expense.Description = dto.Description;
        expense.Amount = dto.Amount;
        expense.Comments = dto.Comments;
        expense.ProjectId = dto.ProjectId;
        expense.UpdatedAt = DateTime.UtcNow;

        var updated = await _expenseRepository.UpdateAsync(expense);
        return MapToDto(updated);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var expense = await _expenseRepository.GetByIdAsync(id);
        if (expense == null || expense.IsAutomatic)
            return false;

        return await _expenseRepository.DeleteAsync(id);
    }

    public async Task<ExpenseSummaryDto> GetMonthlySummaryAsync(int year, int month)
    {
        var startDate = new DateTime(year, month, 1);
        var endDate = startDate.AddMonths(1).AddDays(-1);

        var expenses = await _expenseRepository.GetByDateRangeAsync(startDate, endDate);
        var salaries = await GetAutomaticExpensesAsync(year, month);

        var summary = new ExpenseSummaryDto
        {
            Year = year,
            Month = month,
            TotalManualExpenses = expenses.Where(e => !e.IsAutomatic).Sum(e => e.Amount),
            TotalSalaries = salaries.Sum(s => s.Amount),
            ExpensesByType = await _expenseRepository.GetMonthlySummaryAsync(year, month),
            TopExpenses = expenses.OrderByDescending(e => e.Amount).Take(5).Select(MapToDto).ToList()
        };

        summary.TotalExpenses = summary.TotalManualExpenses + summary.TotalSalaries;

        return summary;
    }

    public async Task<ExpenseSummaryDto> GetAnnualSummaryAsync(int year)
    {
        var startDate = new DateTime(year, 1, 1);
        var endDate = new DateTime(year, 12, 31);

        var expenses = await _expenseRepository.GetByDateRangeAsync(startDate, endDate);
        var totalSalaries = 0m;

        for (int month = 1; month <= 12; month++)
        {
            var salaries = await GetAutomaticExpensesAsync(year, month);
            totalSalaries += salaries.Sum(s => s.Amount);
        }

        var summary = new ExpenseSummaryDto
        {
            Year = year,
            TotalManualExpenses = expenses.Where(e => !e.IsAutomatic).Sum(e => e.Amount),
            TotalSalaries = totalSalaries,
            ExpensesByType = await _expenseRepository.GetAnnualSummaryAsync(year),
            TopExpenses = expenses.OrderByDescending(e => e.Amount).Take(10).Select(MapToDto).ToList()
        };

        summary.TotalExpenses = summary.TotalManualExpenses + summary.TotalSalaries;

        return summary;
    }

    public async Task<IEnumerable<AutomaticExpenseDto>> GetAutomaticExpensesAsync(int year, int month)
    {
        var employees = await _employeeRepository.GetAllAsync();
        var automaticExpenses = new List<AutomaticExpenseDto>();

        foreach (var employee in employees.Where(e => e.Status == EmployeeStatus.Active))
        {
            var currentSalary = employee.GetCurrentSalary();
            if (currentSalary != null)
            {
                automaticExpenses.Add(new AutomaticExpenseDto
                {
                    EmployeeId = employee.Id,
                    EmployeeName = employee.EmployeeName,
                    Amount = currentSalary.Amount,
                    PaymentType = currentSalary.PaymentType.ToString(),
                    Date = new DateTime(year, month, 1)
                });
            }
        }

        return automaticExpenses;
    }

    public async Task<ExpenseAttachmentDto?> UploadAttachmentAsync(int expenseId, IFormFile file)
    {
        var expense = await _expenseRepository.GetByIdAsync(expenseId);
        if (expense == null)
            return null;

        // Create upload directory
        var uploadPath = Path.Combine("wwwroot", "uploads", "expenses", expenseId.ToString());
        Directory.CreateDirectory(uploadPath);

        // Generate unique filename
        var fileName = $"{Guid.NewGuid()}_{file.FileName}";
        var filePath = Path.Combine(uploadPath, fileName);

        // Save file
        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await file.CopyToAsync(stream);
        }

        // Create attachment record
        var attachment = new ExpenseAttachment
        {
            ExpenseId = expenseId,
            FileName = file.FileName,
            FilePath = filePath.Replace("wwwroot", ""),
            FileSize = file.Length,
            ContentType = file.ContentType,
            UploadedAt = DateTime.UtcNow
        };

        var created = await _expenseRepository.AddAttachmentAsync(attachment);

        return new ExpenseAttachmentDto
        {
            Id = created.Id,
            ExpenseId = created.ExpenseId,
            FileName = created.FileName,
            FilePath = created.FilePath,
            FileSize = created.FileSize,
            ContentType = created.ContentType,
            UploadedAt = created.UploadedAt
        };
    }

    public async Task<bool> DeleteAttachmentAsync(int attachmentId)
    {
        var attachment = await _expenseRepository.GetAttachmentByIdAsync(attachmentId);
        if (attachment == null)
            return false;

        // Delete physical file
        var fullPath = Path.Combine("wwwroot", attachment.FilePath.TrimStart('/'));
        if (File.Exists(fullPath))
        {
            File.Delete(fullPath);
        }

        return await _expenseRepository.DeleteAttachmentAsync(attachmentId);
    }

    public async Task<IEnumerable<string>> GetSearchSuggestionsAsync(string term)
    {
        var expenses = await _expenseRepository.SearchAsync(term);
        var suggestions = new HashSet<string>();

        foreach (var expense in expenses.Take(10))
        {
            suggestions.Add(expense.Description);
            if (!string.IsNullOrWhiteSpace(expense.Comments))
                suggestions.Add(expense.Comments);
        }

        return suggestions.Take(5);
    }

    private ExpenseDto MapToDto(Expense expense)
    {
        return new ExpenseDto
        {
            Id = expense.Id,
            ExpenseDate = expense.ExpenseDate,
            ExpenseType = expense.ExpenseType,
            ExpenseTypeDisplay = GetExpenseTypeDisplay(expense.ExpenseType, expense.OtherExpenseType),
            OtherExpenseType = expense.OtherExpenseType,
            Description = expense.Description,
            Amount = expense.Amount,
            Comments = expense.Comments,
            ProjectId = expense.ProjectId,
            ProjectName = expense.Project?.ProjectName,
            EmployeeId = expense.EmployeeId,
            EmployeeName = expense.Employee?.EmployeeName,
            IsAutomatic = expense.IsAutomatic,
            CreatedAt = expense.CreatedAt,
            UpdatedAt = expense.UpdatedAt,
            Attachments = expense.Attachments.Select(a => new ExpenseAttachmentDto
            {
                Id = a.Id,
                ExpenseId = a.ExpenseId,
                FileName = a.FileName,
                FilePath = a.FilePath,
                FileSize = a.FileSize,
                ContentType = a.ContentType,
                UploadedAt = a.UploadedAt
            }).ToList()
        };
    }

    private string GetExpenseTypeDisplay(ExpenseType type, string? otherType)
    {
        if (type == ExpenseType.Other && !string.IsNullOrWhiteSpace(otherType))
            return otherType;

        return type switch
        {
            ExpenseType.OfficeRent => "משרדים/שכירות",
            ExpenseType.Utilities => "חשמל/מים/גז",
            ExpenseType.InternetTelephone => "אינטרנט/טלפון",
            ExpenseType.SoftwareLicenses => "רישיונות תוכנה",
            ExpenseType.OfficeEquipment => "ציוד משרדי",
            ExpenseType.CompanyServices => "שירותי חברה (עו\"ד, רו\"ח)",
            ExpenseType.MarketingAdvertising => "פרסום ושיווק",
            ExpenseType.CustomerHospitality => "אירוח לקוחות",
            ExpenseType.Travel => "נסיעות",
            ExpenseType.Insurance => "ביטוח",
            ExpenseType.Salary => "משכורות",
            _ => "אחר"
        };
    }
}