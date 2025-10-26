using CustomerProjectManagement.Domain.Enums;

namespace CustomerProjectManagement.Domain.Entities;

public class Employee
{
    public int Id { get; set; }
    
    // Core Fields
    public string EmployeeName { get; set; } = string.Empty;
    public string? Position { get; set; }
    public string? Email { get; set; }
    public string? Phone { get; set; }
    public string? Address { get; set; }
    
    // Employment Details
    public DateTime StartDate { get; set; }
    public EmployeeStatus Status { get; set; } = EmployeeStatus.Active;
    
    // Soft Delete
    public bool IsDeleted { get; set; } = false;
    
    // Navigation Properties
    public ICollection<SalaryRecord> SalaryRecords { get; set; } = new List<SalaryRecord>();
    public ICollection<ProjectEmployee> ProjectEmployees { get; set; } = new List<ProjectEmployee>();
    
    // Helper method to get current salary
    public SalaryRecord? GetCurrentSalary()
    {
        return SalaryRecords
            .Where(s => s.IsActive && s.StartDate <= DateTime.Now)
            .OrderByDescending(s => s.StartDate)
            .FirstOrDefault();
    }
    
    // Helper method to get current hourly wage
    public decimal? GetCurrentHourlyWage()
    {
        var currentSalary = GetCurrentSalary();
        if (currentSalary == null) return null;
        
        if (currentSalary.PaymentType == PaymentType.Hourly)
            return currentSalary.Amount;
        
        // Convert monthly to hourly (160 hours per month)
        return currentSalary.Amount / 160;
    }
}