using Microsoft.EntityFrameworkCore;
using CustomerProjectManagement.Domain.Entities;
using CustomerProjectManagement.Domain.Interfaces;
using CustomerProjectManagement.Infrastructure.Data;
using CustomerProjectManagement.Application.DTOs;
using CustomerProjectManagement.Domain.Enums;

namespace CustomerProjectManagement.Infrastructure.Repositories;

public class EmployeeRepository : IEmployeeRepository
{
    private readonly ApplicationDbContext _context;

    public EmployeeRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<Employee>> GetAllAsync()
    {
        return await _context.Employees
            .Include(e => e.SalaryRecords.Where(s => s.IsActive))
            .OrderBy(e => e.EmployeeName)
            .ToListAsync();
    }

    public async Task<Employee?> GetByIdAsync(int id)
    {
        return await _context.Employees
            .Include(e => e.SalaryRecords.Where(s => s.IsActive))
            .FirstOrDefaultAsync(e => e.Id == id);
    }

    public async Task<Employee?> GetByIdWithSalaryHistoryAsync(int id)
    {
        return await _context.Employees
            .Include(e => e.SalaryRecords.OrderByDescending(s => s.StartDate))
            .FirstOrDefaultAsync(e => e.Id == id);
    }

    public async Task<IEnumerable<Employee>> SearchAsync(string? searchTerm = null, int? status = null, int? paymentType = null)
    {
        var query = _context.Employees
            .Include(e => e.SalaryRecords.Where(s => s.IsActive))
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(searchTerm))
        {
            var term = searchTerm.ToLower();
            query = query.Where(e => 
                e.EmployeeName.ToLower().Contains(term) ||
                (e.Email != null && e.Email.ToLower().Contains(term)) ||
                (e.Phone != null && e.Phone.Contains(term)));
        }

        if (status.HasValue)
        {
            query = query.Where(e => (int)e.Status == status.Value);
        }

        if (paymentType.HasValue)
        {
            query = query.Where(e => e.SalaryRecords.Any(s => s.IsActive && (int)s.PaymentType == paymentType.Value));
        }

        return await query.OrderBy(e => e.EmployeeName).ToListAsync();
    }

    public async Task<Employee> CreateAsync(Employee employee)
    {
        _context.Employees.Add(employee);
        await _context.SaveChangesAsync();
        return employee;
    }

    public async Task<Employee?> UpdateAsync(Employee employee)
    {
        var existingEmployee = await _context.Employees.FindAsync(employee.Id);
        if (existingEmployee == null)
            return null;

        existingEmployee.EmployeeName = employee.EmployeeName;
        existingEmployee.Position = employee.Position;
        existingEmployee.Email = employee.Email;
        existingEmployee.Phone = employee.Phone;
        existingEmployee.Address = employee.Address;
        existingEmployee.StartDate = employee.StartDate;
        existingEmployee.Status = employee.Status;

        await _context.SaveChangesAsync();
        return existingEmployee;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var employee = await _context.Employees.FindAsync(id);
        if (employee == null)
            return false;

        employee.IsDeleted = true;

        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> ExistsAsync(int id)
    {
        return await _context.Employees.AnyAsync(e => e.Id == id);
    }

    public async Task<IEnumerable<SalaryRecord>> GetSalaryHistoryAsync(int employeeId)
    {
        return await _context.SalaryRecords
            .Where(s => s.EmployeeId == employeeId)
            .OrderByDescending(s => s.StartDate)
            .ToListAsync();
    }

    public async Task<SalaryRecord?> GetCurrentSalaryAsync(int employeeId)
    {
        return await _context.SalaryRecords
            .Where(s => s.EmployeeId == employeeId && s.IsActive && s.StartDate <= DateTime.Now)
            .OrderByDescending(s => s.StartDate)
            .FirstOrDefaultAsync();
    }

    public async Task<SalaryRecord> CreateSalaryRecordAsync(SalaryRecord salaryRecord)
    {
        _context.SalaryRecords.Add(salaryRecord);
        await _context.SaveChangesAsync();
        return salaryRecord;
    }

    public async Task<bool> DeactivateCurrentSalaryAsync(int employeeId, DateTime endDate)
    {
        var currentSalary = await GetCurrentSalaryAsync(employeeId);
        if (currentSalary == null)
            return false;

        currentSalary.IsActive = false;
        currentSalary.EndDate = endDate;

        await _context.SaveChangesAsync();
        return true;
    }
}