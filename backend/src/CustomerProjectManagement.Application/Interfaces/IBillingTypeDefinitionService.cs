using CustomerProjectManagement.Application.DTOs;

namespace CustomerProjectManagement.Application.Interfaces;

public interface IBillingTypeDefinitionService
{
    Task<IEnumerable<BillingTypeDefinitionDto>> GetAllAsync();
    Task<IEnumerable<BillingTypeDefinitionDto>> GetActiveAsync();
    Task<BillingTypeDefinitionDto?> GetByIdAsync(int id);
    Task<IEnumerable<BillingTypeDefinitionDto>> SearchAsync(BillingTypeDefinitionFilterDto filter);
    Task<BillingTypeDefinitionDto> CreateAsync(CreateBillingTypeDefinitionDto dto);
    Task<BillingTypeDefinitionDto> UpdateAsync(int id, UpdateBillingTypeDefinitionDto dto);
    Task DeleteAsync(int id);
}