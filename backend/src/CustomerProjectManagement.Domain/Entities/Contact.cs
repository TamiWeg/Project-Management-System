namespace CustomerProjectManagement.Domain.Entities;

public class Contact
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public string? Email { get; set; }
    public string? Role { get; set; }
    public string? Notes { get; set; }
    
    // Foreign Key
    public int CustomerId { get; set; }
    public Customer Customer { get; set; } = null!;
}