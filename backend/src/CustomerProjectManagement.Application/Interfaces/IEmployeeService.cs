using CustomerProjectManagement.Application.DTOs;

namespace CustomerProjectManagement.Application.Interfaces;

public interface IEmployeeService
{
    Task<IEnumerable<EmployeeDto>> GetAllAsync();
    Task<EmployeeDto?> GetByIdAsync(int id);
    Task<IEnumerable<EmployeeDto>> SearchAsync(EmployeeFilterDto filter);
    Task<EmployeeDto> CreateAsync(CreateEmployeeDto dto);
    Task<EmployeeDto?> UpdateAsync(int id, UpdateEmployeeDto dto);
    Task<bool> DeleteAsync(int id);
    
    // Salary-related methods
    Task<IEnumerable<SalaryRecordDto>> GetSalaryHistoryAsync(int employeeId);
    Task<SalaryRecordDto?> GetCurrentSalaryAsync(int employeeId);
    Task<SalaryRecordDto> CreateSalaryRecordAsync(CreateSalaryRecordDto dto);
}