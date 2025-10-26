using CustomerProjectManagement.Domain.Entities;
using CustomerProjectManagement.Domain.Enums;

namespace CustomerProjectManagement.Domain.Interfaces;

public interface IMonthlyChargeRepository
{
    Task<MonthlyCharge?> GetByIdAsync(int id);
    Task<List<MonthlyCharge>> GetByProjectIdAsync(int projectId);
    Task<List<MonthlyCharge>> GetActiveChargesByProjectIdAsync(int projectId);
    Task<List<MonthlyCharge>> GetChargesByStatusAsync(int projectId, MonthlyChargeStatus status);
    Task<MonthlyCharge> CreateAsync(MonthlyCharge monthlyCharge);
    Task<MonthlyCharge> UpdateAsync(MonthlyCharge monthlyCharge);
    Task DeleteAsync(int id);
    Task UpdateExpiredChargesStatusAsync();
    Task<bool> ExistsAsync(int id);
}