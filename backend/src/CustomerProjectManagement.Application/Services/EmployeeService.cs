using CustomerProjectManagement.Application.DTOs;
using CustomerProjectManagement.Application.Interfaces;
using CustomerProjectManagement.Domain.Entities;
using CustomerProjectManagement.Domain.Interfaces;
using CustomerProjectManagement.Domain.Enums;

namespace CustomerProjectManagement.Application.Services;

public class EmployeeService : IEmployeeService
{
    private readonly IEmployeeRepository _employeeRepository;

    public EmployeeService(IEmployeeRepository employeeRepository)
    {
        _employeeRepository = employeeRepository;
    }

    public async Task<IEnumerable<EmployeeDto>> GetAllAsync()
    {
        var employees = await _employeeRepository.GetAllAsync();
        return employees.Select(MapToEmployeeDto);
    }

    public async Task<EmployeeDto?> GetByIdAsync(int id)
    {
        var employee = await _employeeRepository.GetByIdAsync(id);
        return employee != null ? MapToEmployeeDto(employee) : null;
    }

    public async Task<IEnumerable<EmployeeDto>> SearchAsync(EmployeeFilterDto filter)
    {
        var employees = await _employeeRepository.SearchAsync(
            filter.SearchTerm, 
            filter.Status.HasValue ? (int)filter.Status.Value : null,
            filter.PaymentType.HasValue ? (int)filter.PaymentType.Value : null
        );
        return employees.Select(MapToEmployeeDto);
    }

    public async Task<EmployeeDto> CreateAsync(CreateEmployeeDto dto)
    {
        // Validate start date
        if (dto.StartDate < new DateTime(2000, 1, 1))
        {
            throw new ArgumentException("Start date cannot be before year 2000");
        }

        // Validate salary if provided
        if (dto.Amount.HasValue && dto.Amount <= 0)
        {
            throw new ArgumentException("Salary amount must be positive");
        }

        if (dto.Amount.HasValue && !dto.PaymentType.HasValue)
        {
            throw new ArgumentException("Payment type is required when amount is provided");
        }

        var employee = new Employee
        {
            EmployeeName = dto.EmployeeName.Trim(),
            Position = dto.Position?.Trim(),
            Email = dto.Email?.Trim(),
            Phone = dto.Phone?.Trim(),
            Address = dto.Address?.Trim(),
            StartDate = dto.StartDate,
            Status = dto.Status
        };

        employee = await _employeeRepository.CreateAsync(employee);

        // Create initial salary record if provided
        if (dto.Amount.HasValue && dto.PaymentType.HasValue)
        {
            var salaryRecord = new SalaryRecord
            {
                EmployeeId = employee.Id,
                PaymentType = dto.PaymentType.Value,
                Amount = dto.Amount.Value,
                StartDate = dto.StartDate,
                Comments = dto.SalaryComments?.Trim(),
                IsActive = true
            };

            await _employeeRepository.CreateSalaryRecordAsync(salaryRecord);
            employee.SalaryRecords.Add(salaryRecord);
        }

        return MapToEmployeeDto(employee);
    }

    public async Task<EmployeeDto?> UpdateAsync(int id, UpdateEmployeeDto dto)
    {
        // Validate start date
        if (dto.StartDate < new DateTime(2000, 1, 1))
        {
            throw new ArgumentException("Start date cannot be before year 2000");
        }

        var existingEmployee = await _employeeRepository.GetByIdAsync(id);
        if (existingEmployee == null)
            return null;

        var updatedEmployee = new Employee
        {
            Id = id,
            EmployeeName = dto.EmployeeName.Trim(),
            Position = dto.Position?.Trim(),
            Email = dto.Email?.Trim(),
            Phone = dto.Phone?.Trim(),
            Address = dto.Address?.Trim(),
            StartDate = dto.StartDate,
            Status = dto.Status
        };

        var result = await _employeeRepository.UpdateAsync(updatedEmployee);
        return result != null ? MapToEmployeeDto(result) : null;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        return await _employeeRepository.DeleteAsync(id);
    }

    public async Task<IEnumerable<SalaryRecordDto>> GetSalaryHistoryAsync(int employeeId)
    {
        var salaryRecords = await _employeeRepository.GetSalaryHistoryAsync(employeeId);
        var employee = await _employeeRepository.GetByIdAsync(employeeId);
        
        return salaryRecords.Select(s => MapToSalaryRecordDto(s, employee?.EmployeeName ?? "Unknown"));
    }

    public async Task<SalaryRecordDto?> GetCurrentSalaryAsync(int employeeId)
    {
        var salaryRecord = await _employeeRepository.GetCurrentSalaryAsync(employeeId);
        if (salaryRecord == null)
            return null;

        var employee = await _employeeRepository.GetByIdAsync(employeeId);
        return MapToSalaryRecordDto(salaryRecord, employee?.EmployeeName ?? "Unknown");
    }

    public async Task<SalaryRecordDto> CreateSalaryRecordAsync(CreateSalaryRecordDto dto)
    {
        // Validate employee exists
        if (!await _employeeRepository.ExistsAsync(dto.EmployeeId))
        {
            throw new ArgumentException("Employee not found");
        }

        // Validate amount
        if (dto.Amount <= 0)
        {
            throw new ArgumentException("Salary amount must be positive");
        }

        // Get employee for start date validation
        var employee = await _employeeRepository.GetByIdAsync(dto.EmployeeId);
        if (employee != null && dto.StartDate < employee.StartDate)
        {
            throw new ArgumentException("Salary start date cannot be before employee start date");
        }

        // Check for duplicate start date
        var existingSalaryRecords = await _employeeRepository.GetSalaryHistoryAsync(dto.EmployeeId);
        if (existingSalaryRecords.Any(s => s.StartDate.Date == dto.StartDate.Date))
        {
            throw new ArgumentException("A salary record with the same start date already exists");
        }

        // Deactivate current salary if exists
        await _employeeRepository.DeactivateCurrentSalaryAsync(dto.EmployeeId, dto.StartDate.AddDays(-1));

        var salaryRecord = new SalaryRecord
        {
            EmployeeId = dto.EmployeeId,
            PaymentType = dto.PaymentType,
            Amount = dto.Amount,
            StartDate = dto.StartDate,
            Comments = dto.Comments?.Trim(),
            IsActive = true
        };

        var result = await _employeeRepository.CreateSalaryRecordAsync(salaryRecord);
        return MapToSalaryRecordDto(result, employee?.EmployeeName ?? "Unknown");
    }

    private static EmployeeDto MapToEmployeeDto(Employee employee)
    {
        var currentSalary = employee.GetCurrentSalary();
        
        return new EmployeeDto
        {
            Id = employee.Id,
            EmployeeName = employee.EmployeeName,
            Position = employee.Position,
            Email = employee.Email,
            Phone = employee.Phone,
            Address = employee.Address,
            StartDate = employee.StartDate,
            Status = employee.Status,
            CurrentSalary = currentSalary != null ? MapToSalaryRecordDto(currentSalary, employee.EmployeeName) : null,
            CurrentHourlyWage = employee.GetCurrentHourlyWage()
        };
    }

    private static SalaryRecordDto MapToSalaryRecordDto(SalaryRecord salaryRecord, string employeeName)
    {
        return new SalaryRecordDto
        {
            Id = salaryRecord.Id,
            EmployeeId = salaryRecord.EmployeeId,
            EmployeeName = employeeName,
            PaymentType = salaryRecord.PaymentType,
            Amount = salaryRecord.Amount,
            StartDate = salaryRecord.StartDate,
            EndDate = salaryRecord.EndDate,
            Comments = salaryRecord.Comments,
            IsActive = salaryRecord.IsActive,
            HourlyRate = salaryRecord.GetHourlyRate()
        };
    }
}