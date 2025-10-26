using CustomerProjectManagement.Domain.Enums;

namespace CustomerProjectManagement.Domain.Entities;

public class Customer
{
    public int Id { get; set; }
    
    // Core Fields
    public string CustomerName { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public string? Email { get; set; }
    public string? Notes { get; set; }
    
    // Technical Links
    public string? DriveLink { get; set; }
    public string? GithubLink { get; set; }
    public string? ServerUrl { get; set; }
    public string? DatabaseName { get; set; }
    
    // Status
    public CustomerStatus Status { get; set; } = CustomerStatus.Active;
    
    // Soft Delete
    public bool IsDeleted { get; set; } = false;
    
    // Navigation Properties
    public ICollection<Contact> Contacts { get; set; } = new List<Contact>();
    public ICollection<Project> Projects { get; set; } = new List<Project>();
}