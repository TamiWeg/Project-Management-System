using CustomerProjectManagement.Application.DTOs;
using CustomerProjectManagement.Application.Interfaces;
using CustomerProjectManagement.Domain.Entities;
using CustomerProjectManagement.Domain.Interfaces;

namespace CustomerProjectManagement.Application.Services;

public class CustomerService : ICustomerService
{
    private readonly ICustomerRepository _repository;

    public CustomerService(ICustomerRepository repository)
    {
        _repository = repository;
    }

    public async Task<CustomerDto?> GetByIdAsync(int id)
    {
        var customer = await _repository.GetByIdAsync(id);
        if (customer == null) return null;
        
        return MapToDto(customer);
    }

    public async Task<IEnumerable<CustomerDto>> GetAllAsync()
    {
        var customers = await _repository.GetAllAsync();
        return customers.Select(MapToDto);
    }

    public async Task<IEnumerable<CustomerDto>> SearchAsync(CustomerFilterDto filter)
    {
        var customers = await _repository.SearchAsync(filter.SearchTerm, filter.Status);
        return customers.Select(MapToDto);
    }

    public async Task<CustomerDto> CreateAsync(CreateCustomerDto dto)
    {
        var customer = new Customer
        {
            CustomerName = dto.CustomerName,
            Phone = dto.Phone,
            Email = dto.Email,
            Notes = dto.Notes,
            DriveLink = dto.DriveLink,
            GithubLink = dto.GithubLink,
            ServerUrl = dto.ServerUrl,
            DatabaseName = dto.DatabaseName,
            Status = dto.Status,
            Contacts = dto.Contacts?.Select(c => new Contact
            {
                Name = c.Name,
                Phone = c.Phone,
                Email = c.Email,
                Role = c.Role,
                Notes = c.Notes
            }).ToList() ?? new List<Contact>()
        };

        var created = await _repository.AddAsync(customer);
        return MapToDto(created);
    }

    public async Task<CustomerDto?> UpdateAsync(int id, UpdateCustomerDto dto)
    {
        var customer = await _repository.GetByIdAsync(id);
        if (customer == null) return null;

        customer.CustomerName = dto.CustomerName;
        customer.Phone = dto.Phone;
        customer.Email = dto.Email;
        customer.Notes = dto.Notes;
        customer.DriveLink = dto.DriveLink;
        customer.GithubLink = dto.GithubLink;
        customer.ServerUrl = dto.ServerUrl;
        customer.DatabaseName = dto.DatabaseName;
        customer.Status = dto.Status;
        
        // Clear existing contacts and add new ones
        customer.Contacts.Clear();
        
        if (dto.Contacts != null)
        {
            foreach (var contactDto in dto.Contacts)
            {
                customer.Contacts.Add(new Contact
                {
                    Name = contactDto.Name,
                    Phone = contactDto.Phone,
                    Email = contactDto.Email,
                    Role = contactDto.Role,
                    Notes = contactDto.Notes,
                    CustomerId = customer.Id
                });
            }
        }

        var updated = await _repository.UpdateAsync(customer);
        return MapToDto(updated);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        return await _repository.SoftDeleteAsync(id);
    }

    private CustomerDto MapToDto(Customer customer)
    {
        return new CustomerDto
        {
            Id = customer.Id,
            CustomerName = customer.CustomerName,
            Phone = customer.Phone,
            Email = customer.Email,
            Notes = customer.Notes,
            DriveLink = customer.DriveLink,
            GithubLink = customer.GithubLink,
            ServerUrl = customer.ServerUrl,
            DatabaseName = customer.DatabaseName,
            Status = customer.Status,
            Contacts = customer.Contacts?.Select(c => new ContactDto
            {
                Id = c.Id,
                Name = c.Name,
                Phone = c.Phone,
                Email = c.Email,
                Role = c.Role,
                Notes = c.Notes,
                CustomerId = c.CustomerId
            }).ToList() ?? new List<ContactDto>()
        };
    }
}