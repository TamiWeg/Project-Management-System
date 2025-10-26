using CustomerProjectManagement.Application.DTOs;
using CustomerProjectManagement.Application.Interfaces;
using CustomerProjectManagement.Domain.Entities;
using CustomerProjectManagement.Domain.Enums;
using CustomerProjectManagement.Domain.Interfaces;

namespace CustomerProjectManagement.Application.Services;

public class MonthlyChargeService : IMonthlyChargeService
{
    private readonly IMonthlyChargeRepository _monthlyChargeRepository;
    private readonly IProjectRepository _projectRepository;

    public MonthlyChargeService(
        IMonthlyChargeRepository monthlyChargeRepository,
        IProjectRepository projectRepository)
    {
        _monthlyChargeRepository = monthlyChargeRepository;
        _projectRepository = projectRepository;
    }

    public async Task<MonthlyChargeDto?> GetByIdAsync(int id)
    {
        var monthlyCharge = await _monthlyChargeRepository.GetByIdAsync(id);
        if (monthlyCharge == null) return null;

        return MapToDto(monthlyCharge);
    }

    public async Task<List<MonthlyChargeDto>> GetByProjectIdAsync(int projectId)
    {
        var charges = await _monthlyChargeRepository.GetByProjectIdAsync(projectId);
        return charges.Select(MapToDto).ToList();
    }

    public async Task<List<MonthlyChargeDto>> GetActiveChargesByProjectIdAsync(int projectId)
    {
        var charges = await _monthlyChargeRepository.GetActiveChargesByProjectIdAsync(projectId);
        return charges.Select(MapToDto).ToList();
    }

    public async Task<MonthlyChargeSummaryDto> GetProjectSummaryAsync(int projectId)
    {
        var project = await _projectRepository.GetByIdAsync(projectId);
        if (project == null)
        {
            return new MonthlyChargeSummaryDto { ProjectId = projectId };
        }

        var allCharges = await _monthlyChargeRepository.GetByProjectIdAsync(projectId);
        var currentDate = DateTime.Now;
        
        // Calculate active charges (currently billing)
        var activeCharges = allCharges.Where(c => 
            c.Status == MonthlyChargeStatus.Active &&
            c.BillingStartDate <= currentDate &&
            (c.BillingEndDate == null || c.BillingEndDate >= currentDate)).ToList();
        
        // Calculate future charges
        var futureCharges = allCharges.Where(c => 
            c.Status == MonthlyChargeStatus.Active &&
            c.BillingStartDate > currentDate).ToList();
        
        // Calculate inactive charges
        var inactiveCharges = allCharges.Where(c => c.Status == MonthlyChargeStatus.Inactive).ToList();

        // Calculate totals (only for active charges)
        var totalIncome = activeCharges.Sum(c => c.MonthlyPricePerCustomer);
        var totalCosts = activeCharges.Sum(c => c.MonthlyCostToYou);
        var netProfit = totalIncome - totalCosts;
        var profitPercentage = totalCosts > 0 ? (netProfit / totalCosts) * 100 : 100;

        // Calculate billing type breakdown
        var billingTypeBreakdown = activeCharges
            .GroupBy(c => c.BillingType == BillingType.Other ? c.CustomBillingType ?? "Other" : c.BillingType.ToString())
            .Select(g => new BillingTypeSummary
            {
                BillingType = g.Key,
                Count = g.Count(),
                TotalIncome = g.Sum(c => c.MonthlyPricePerCustomer),
                TotalCosts = g.Sum(c => c.MonthlyCostToYou),
                NetProfit = g.Sum(c => c.MonthlyPricePerCustomer - c.MonthlyCostToYou)
            }).ToList();

        return new MonthlyChargeSummaryDto
        {
            ProjectId = projectId,
            ProjectName = project.ProjectName,
            CustomerName = project.Customer?.CustomerName,
            TotalMonthlyIncome = totalIncome,
            TotalMonthlyCosts = totalCosts,
            NetMonthlyProfit = netProfit,
            ProfitPercentage = profitPercentage,
            ActiveChargesCount = activeCharges.Count,
            InactiveChargesCount = inactiveCharges.Count,
            FutureChargesCount = futureCharges.Count,
            TotalChargesCount = allCharges.Count,
            EarliestStartDate = allCharges.Any() ? allCharges.Min(c => c.BillingStartDate) : null,
            LatestEndDate = allCharges.Where(c => c.BillingEndDate.HasValue).Any() 
                ? allCharges.Where(c => c.BillingEndDate.HasValue).Max(c => c.BillingEndDate) 
                : null,
            BillingTypeBreakdown = billingTypeBreakdown
        };
    }

    public async Task<MonthlyChargeDto> CreateAsync(CreateMonthlyChargeDto dto)
    {
        var monthlyCharge = new MonthlyCharge
        {
            ProjectId = dto.ProjectId,
            BillingType = dto.BillingType,
            CustomBillingType = dto.CustomBillingType,
            BillingDescription = dto.BillingDescription,
            MonthlyPricePerCustomer = dto.MonthlyPricePerCustomer,
            MonthlyCostToYou = dto.MonthlyCostToYou,
            BillingStartDate = dto.BillingStartDate,
            BillingEndDate = dto.BillingEndDate,
            Status = dto.Status,
            Comments = dto.Comments,
            IsDeleted = false
        };

        var created = await _monthlyChargeRepository.CreateAsync(monthlyCharge);
        return MapToDto(created);
    }

    public async Task<MonthlyChargeDto?> UpdateAsync(int id, UpdateMonthlyChargeDto dto)
    {
        var monthlyCharge = await _monthlyChargeRepository.GetByIdAsync(id);
        if (monthlyCharge == null) return null;

        monthlyCharge.BillingType = dto.BillingType;
        monthlyCharge.CustomBillingType = dto.CustomBillingType;
        monthlyCharge.BillingDescription = dto.BillingDescription;
        monthlyCharge.MonthlyPricePerCustomer = dto.MonthlyPricePerCustomer;
        monthlyCharge.MonthlyCostToYou = dto.MonthlyCostToYou;
        monthlyCharge.BillingStartDate = dto.BillingStartDate;
        monthlyCharge.BillingEndDate = dto.BillingEndDate;
        monthlyCharge.Status = dto.Status;
        monthlyCharge.Comments = dto.Comments;

        var updated = await _monthlyChargeRepository.UpdateAsync(monthlyCharge);
        return MapToDto(updated);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        if (!await _monthlyChargeRepository.ExistsAsync(id))
            return false;

        await _monthlyChargeRepository.DeleteAsync(id);
        return true;
    }

    public async Task<bool> DeactivateChargeAsync(int id)
    {
        var monthlyCharge = await _monthlyChargeRepository.GetByIdAsync(id);
        if (monthlyCharge == null) return false;

        monthlyCharge.Status = MonthlyChargeStatus.Inactive;
        monthlyCharge.BillingEndDate = DateTime.Now;
        
        await _monthlyChargeRepository.UpdateAsync(monthlyCharge);
        return true;
    }

    public async Task UpdateExpiredChargesAsync()
    {
        await _monthlyChargeRepository.UpdateExpiredChargesStatusAsync();
    }

    private MonthlyChargeDto MapToDto(MonthlyCharge monthlyCharge)
    {
        var currentDate = DateTime.Now;
        var billingTypeDisplay = monthlyCharge.BillingType == BillingType.Other 
            ? monthlyCharge.CustomBillingType ?? "Other" 
            : GetBillingTypeDisplay(monthlyCharge.BillingType);

        return new MonthlyChargeDto
        {
            Id = monthlyCharge.Id,
            ProjectId = monthlyCharge.ProjectId,
            BillingType = monthlyCharge.BillingType,
            BillingTypeDisplay = billingTypeDisplay,
            CustomBillingType = monthlyCharge.CustomBillingType,
            BillingDescription = monthlyCharge.BillingDescription,
            MonthlyPricePerCustomer = monthlyCharge.MonthlyPricePerCustomer,
            MonthlyCostToYou = monthlyCharge.MonthlyCostToYou,
            BillingStartDate = monthlyCharge.BillingStartDate,
            BillingEndDate = monthlyCharge.BillingEndDate,
            Status = monthlyCharge.Status,
            StatusDisplay = GetStatusDisplay(monthlyCharge.Status),
            Comments = monthlyCharge.Comments,
            CreatedAt = monthlyCharge.CreatedAt,
            UpdatedAt = monthlyCharge.UpdatedAt,
            NetMonthlyProfit = monthlyCharge.NetMonthlyProfit,
            ProfitPercentage = monthlyCharge.ProfitPercentage,
            IsCurrentlyActive = monthlyCharge.IsCurrentlyActive,
            IsFutureCharge = monthlyCharge.BillingStartDate > currentDate
        };
    }

    private string GetBillingTypeDisplay(BillingType type)
    {
        return type switch
        {
            BillingType.Server => "שרת",
            BillingType.EmailService => "שירות דוא\"ל",
            BillingType.AIService => "שירות AI",
            BillingType.SMSService => "שירות SMS",
            BillingType.Other => "אחר",
            _ => type.ToString()
        };
    }

    private string GetStatusDisplay(MonthlyChargeStatus status)
    {
        return status switch
        {
            MonthlyChargeStatus.Active => "פעיל",
            MonthlyChargeStatus.Inactive => "לא פעיל",
            _ => status.ToString()
        };
    }
}