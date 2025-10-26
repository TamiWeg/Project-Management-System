using CustomerProjectManagement.Application.DTOs;
using CustomerProjectManagement.Application.Interfaces;
using CustomerProjectManagement.Domain.Entities;
using CustomerProjectManagement.Domain.Repositories;

namespace CustomerProjectManagement.Application.Services;

public class BillingTypeDefinitionService : IBillingTypeDefinitionService
{
    private readonly IBillingTypeDefinitionRepository _repository;

    public BillingTypeDefinitionService(IBillingTypeDefinitionRepository repository)
    {
        _repository = repository;
    }

    public async Task<IEnumerable<BillingTypeDefinitionDto>> GetAllAsync()
    {
        var entities = await _repository.GetAllAsync();
        return entities.Select(MapToDto);
    }

    public async Task<IEnumerable<BillingTypeDefinitionDto>> GetActiveAsync()
    {
        var entities = await _repository.GetActiveAsync();
        return entities.Select(MapToDto);
    }

    public async Task<BillingTypeDefinitionDto?> GetByIdAsync(int id)
    {
        var entity = await _repository.GetByIdAsync(id);
        return entity != null ? MapToDto(entity) : null;
    }

    public async Task<IEnumerable<BillingTypeDefinitionDto>> SearchAsync(BillingTypeDefinitionFilterDto filter)
    {
        var entities = await _repository.GetAllAsync();

        if (filter.IsActive.HasValue)
        {
            entities = entities.Where(e => e.IsActive == filter.IsActive.Value);
        }

        if (!string.IsNullOrWhiteSpace(filter.SearchTerm))
        {
            var searchTerm = filter.SearchTerm.ToLower();
            entities = entities.Where(e =>
                e.Name.ToLower().Contains(searchTerm) ||
                e.Description.ToLower().Contains(searchTerm));
        }

        return entities.Select(MapToDto);
    }

    public async Task<BillingTypeDefinitionDto> CreateAsync(CreateBillingTypeDefinitionDto dto)
    {
        // Check if name already exists
        if (await _repository.NameExistsAsync(dto.Name))
        {
            throw new InvalidOperationException($"Billing type with name '{dto.Name}' already exists");
        }

        var entity = new BillingTypeDefinition
        {
            Name = dto.Name,
            Description = dto.Description,
            DefaultPrice = dto.DefaultPrice,
            DefaultMonthlyCost = dto.DefaultMonthlyCost,
            IsActive = dto.IsActive
        };

        var created = await _repository.AddAsync(entity);
        return MapToDto(created);
    }

    public async Task<BillingTypeDefinitionDto> UpdateAsync(int id, UpdateBillingTypeDefinitionDto dto)
    {
        var entity = await _repository.GetByIdAsync(id);
        if (entity == null)
        {
            throw new KeyNotFoundException($"Billing type with id {id} not found");
        }

        // Check if name already exists (excluding current entity)
        if (await _repository.NameExistsAsync(dto.Name, id))
        {
            throw new InvalidOperationException($"Billing type with name '{dto.Name}' already exists");
        }

        entity.Name = dto.Name;
        entity.Description = dto.Description;
        entity.DefaultPrice = dto.DefaultPrice;
        entity.DefaultMonthlyCost = dto.DefaultMonthlyCost;
        entity.IsActive = dto.IsActive;

        var updated = await _repository.UpdateAsync(entity);
        return MapToDto(updated);
    }

    public async Task DeleteAsync(int id)
    {
        var entity = await _repository.GetByIdAsync(id);
        if (entity == null)
        {
            throw new KeyNotFoundException($"Billing type with id {id} not found");
        }

        await _repository.DeleteAsync(id);
    }

    private static BillingTypeDefinitionDto MapToDto(BillingTypeDefinition entity)
    {
        return new BillingTypeDefinitionDto
        {
            Id = entity.Id,
            Name = entity.Name,
            Description = entity.Description,
            DefaultPrice = entity.DefaultPrice,
            DefaultMonthlyCost = entity.DefaultMonthlyCost,
            IsActive = entity.IsActive,
            CreatedAt = entity.CreatedAt,
            UpdatedAt = entity.UpdatedAt
        };
    }
}