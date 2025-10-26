using CustomerProjectManagement.Domain.Entities;
using CustomerProjectManagement.Domain.Enums;

namespace CustomerProjectManagement.Domain.Interfaces;

public interface ICustomerRepository
{
    Task<Customer?> GetByIdAsync(int id);
    Task<IEnumerable<Customer>> GetAllAsync();
    Task<IEnumerable<Customer>> SearchAsync(string? searchTerm, CustomerStatus? status);
    Task<Customer> AddAsync(Customer customer);
    Task<Customer> UpdateAsync(Customer customer);
    Task<bool> SoftDeleteAsync(int id);
    Task<bool> ExistsAsync(int id);
}