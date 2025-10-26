using CustomerProjectManagement.Domain.Entities;

namespace CustomerProjectManagement.Domain.Interfaces;

public interface IEmployeeRepository
{
    Task<IEnumerable<Employee>> GetAllAsync();
    Task<Employee?> GetByIdAsync(int id);
    Task<Employee?> GetByIdWithSalaryHistoryAsync(int id);
    Task<IEnumerable<Employee>> SearchAsync(string? searchTerm = null, int? status = null, int? paymentType = null);
    Task<Employee> CreateAsync(Employee employee);
    Task<Employee?> UpdateAsync(Employee employee);
    Task<bool> DeleteAsync(int id);
    Task<bool> ExistsAsync(int id);
    
    // Salary-related methods
    Task<IEnumerable<SalaryRecord>> GetSalaryHistoryAsync(int employeeId);
    Task<SalaryRecord?> GetCurrentSalaryAsync(int employeeId);
    Task<SalaryRecord> CreateSalaryRecordAsync(SalaryRecord salaryRecord);
    Task<bool> DeactivateCurrentSalaryAsync(int employeeId, DateTime endDate);
}