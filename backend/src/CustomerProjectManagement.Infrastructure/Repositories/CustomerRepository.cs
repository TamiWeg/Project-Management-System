using Microsoft.EntityFrameworkCore;
using CustomerProjectManagement.Domain.Entities;
using CustomerProjectManagement.Domain.Interfaces;
using CustomerProjectManagement.Domain.Enums;
using CustomerProjectManagement.Infrastructure.Data;

namespace CustomerProjectManagement.Infrastructure.Repositories;

public class CustomerRepository : ICustomerRepository
{
    private readonly ApplicationDbContext _context;

    public CustomerRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<Customer?> GetByIdAsync(int id)
    {
        return await _context.Customers
            .Include(c => c.Contacts)
            .Where(c => !c.IsDeleted && c.Id == id)
            .FirstOrDefaultAsync();
    }

    public async Task<IEnumerable<Customer>> GetAllAsync()
    {
        return await _context.Customers
            .Include(c => c.Contacts)
            .Where(c => !c.IsDeleted)
            .OrderByDescending(c => c.Id)
            .ToListAsync();
    }

    public async Task<IEnumerable<Customer>> SearchAsync(string? searchTerm, CustomerStatus? status)
    {
        var query = _context.Customers
            .Include(c => c.Contacts)
            .Where(c => !c.IsDeleted);

        if (!string.IsNullOrWhiteSpace(searchTerm))
        {
            var lowerSearchTerm = searchTerm.ToLower();
            query = query.Where(c => 
                c.CustomerName.ToLower().Contains(lowerSearchTerm) ||
                (c.Phone != null && c.Phone.ToLower().Contains(lowerSearchTerm)) ||
                (c.Email != null && c.Email.ToLower().Contains(lowerSearchTerm)));
        }

        if (status.HasValue)
        {
            query = query.Where(c => c.Status == status.Value);
        }

        return await query.OrderByDescending(c => c.Id).ToListAsync();
    }

    public async Task<Customer> AddAsync(Customer customer)
    {
        _context.Customers.Add(customer);
        await _context.SaveChangesAsync();
        
        // Reload with contacts
        return await GetByIdAsync(customer.Id) ?? customer;
    }

    public async Task<Customer> UpdateAsync(Customer customer)
    {
        _context.Customers.Update(customer);
        await _context.SaveChangesAsync();
        
        // Reload with contacts
        return await GetByIdAsync(customer.Id) ?? customer;
    }

    public async Task<bool> SoftDeleteAsync(int id)
    {
        var customer = await _context.Customers.FindAsync(id);
        if (customer == null || customer.IsDeleted)
            return false;

        customer.IsDeleted = true;
        
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> ExistsAsync(int id)
    {
        return await _context.Customers
            .AnyAsync(c => c.Id == id && !c.IsDeleted);
    }
}