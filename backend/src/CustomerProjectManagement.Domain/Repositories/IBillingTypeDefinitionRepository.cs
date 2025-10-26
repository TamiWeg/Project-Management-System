using CustomerProjectManagement.Domain.Entities;

namespace CustomerProjectManagement.Domain.Repositories;

public interface IBillingTypeDefinitionRepository
{
    Task<IEnumerable<BillingTypeDefinition>> GetAllAsync();
    Task<IEnumerable<BillingTypeDefinition>> GetActiveAsync();
    Task<BillingTypeDefinition?> GetByIdAsync(int id);
    Task<BillingTypeDefinition?> GetByNameAsync(string name);
    Task<BillingTypeDefinition> AddAsync(BillingTypeDefinition entity);
    Task<BillingTypeDefinition> UpdateAsync(BillingTypeDefinition entity);
    Task DeleteAsync(int id);
    Task<bool> ExistsAsync(int id);
    Task<bool> NameExistsAsync(string name, int? excludeId = null);
}