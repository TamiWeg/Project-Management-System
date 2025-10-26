using CustomerProjectManagement.Domain.Enums;

namespace CustomerProjectManagement.Domain.Entities;

public class SalaryRecord
{
    public int Id { get; set; }
    
    // Employee Reference
    public int EmployeeId { get; set; }
    public Employee Employee { get; set; } = null!;
    
    // Salary Details
    public PaymentType PaymentType { get; set; }
    public decimal Amount { get; set; }
    
    // Date Range
    public DateTime StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    
    // Additional Information
    public string? Comments { get; set; }
    
    // Status
    public bool IsActive { get; set; } = true;
    
    // Helper method to get hourly rate
    public decimal GetHourlyRate()
    {
        if (PaymentType == PaymentType.Hourly)
            return Amount;
        
        // Convert monthly to hourly (160 hours per month)
        return Amount / 160;
    }
    
    // Helper method to check if record is valid for a specific date
    public bool IsValidForDate(DateTime date)
    {
        return IsActive && 
               StartDate <= date && 
               (EndDate == null || EndDate >= date);
    }
}