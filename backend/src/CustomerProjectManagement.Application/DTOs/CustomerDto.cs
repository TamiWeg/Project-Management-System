using CustomerProjectManagement.Domain.Enums;

namespace CustomerProjectManagement.Application.DTOs;

public class CustomerDto
{
    public int Id { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public string? Email { get; set; }
    public string? Notes { get; set; }
    public string? DriveLink { get; set; }
    public string? GithubLink { get; set; }
    public string? ServerUrl { get; set; }
    public string? DatabaseName { get; set; }
    public CustomerStatus Status { get; set; }
    public string StatusDisplay => Status.ToString();
    public List<ContactDto> Contacts { get; set; } = new List<ContactDto>();
}

public class CreateCustomerDto
{
    public string CustomerName { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public string? Email { get; set; }
    public string? Notes { get; set; }
    public string? DriveLink { get; set; }
    public string? GithubLink { get; set; }
    public string? ServerUrl { get; set; }
    public string? DatabaseName { get; set; }
    public CustomerStatus Status { get; set; } = CustomerStatus.Active;
    public List<CreateContactDto>? Contacts { get; set; }
}

public class UpdateCustomerDto
{
    public string CustomerName { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public string? Email { get; set; }
    public string? Notes { get; set; }
    public string? DriveLink { get; set; }
    public string? GithubLink { get; set; }
    public string? ServerUrl { get; set; }
    public string? DatabaseName { get; set; }
    public CustomerStatus Status { get; set; }
    public List<UpdateContactDto>? Contacts { get; set; }
}

public class CustomerFilterDto
{
    public string? SearchTerm { get; set; }
    public CustomerStatus? Status { get; set; }
}