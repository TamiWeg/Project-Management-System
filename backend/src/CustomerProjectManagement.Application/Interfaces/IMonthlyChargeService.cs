using CustomerProjectManagement.Application.DTOs;

namespace CustomerProjectManagement.Application.Interfaces;

public interface IMonthlyChargeService
{
    Task<MonthlyChargeDto?> GetByIdAsync(int id);
    Task<List<MonthlyChargeDto>> GetByProjectIdAsync(int projectId);
    Task<List<MonthlyChargeDto>> GetActiveChargesByProjectIdAsync(int projectId);
    Task<MonthlyChargeSummaryDto> GetProjectSummaryAsync(int projectId);
    Task<MonthlyChargeDto> CreateAsync(CreateMonthlyChargeDto dto);
    Task<MonthlyChargeDto?> UpdateAsync(int id, UpdateMonthlyChargeDto dto);
    Task<bool> DeleteAsync(int id);
    Task<bool> DeactivateChargeAsync(int id);
    Task UpdateExpiredChargesAsync();
}