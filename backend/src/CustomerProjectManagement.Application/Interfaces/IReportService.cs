using CustomerProjectManagement.Application.DTOs;

namespace CustomerProjectManagement.Application.Interfaces;

public interface IReportService
{
    Task<FinancialOverviewDto> GetFinancialOverviewAsync(DateTime? startDate = null, DateTime? endDate = null);
    Task<IncomeReportDto> GetIncomeAnalysisAsync(ReportFilterDto filter);
    Task<ExpenseReportDto> GetExpenseAnalysisAsync(ReportFilterDto filter);
    Task<ProjectProfitabilityReportDto> GetProjectProfitabilityAsync(ReportFilterDto filter);
    Task<CashFlowReportDto> GetCashFlowForecastAsync(int forecastMonths = 6);
    Task<Dictionary<string, object>> GetCustomerRevenueReportAsync(int customerId);
    Task<List<MonthlyTrendDto>> GetMonthlyComparisonAsync(int year);
    Task<byte[]> ExportReportAsync(string reportType, string format, ReportFilterDto filter);

    // New report methods for PDF export
    Task<RevenueAnalysisReportDto> GetRevenueAnalysisReportAsync(DateTime? startDate = null, DateTime? endDate = null);
    Task<ExpenseBreakdownReportDto> GetExpenseBreakdownReportAsync(DateTime? startDate = null, DateTime? endDate = null);
    Task<SimplifiedProjectProfitabilityReportDto> GetProjectProfitabilityReportForPdfAsync(DateTime? startDate = null, DateTime? endDate = null);
    Task<SimplifiedCashFlowReportDto> GetCashFlowReportAsync(DateTime? startDate = null, DateTime? endDate = null);
    Task<AccountsReceivableReportDto> GetAccountsReceivableReportAsync(DateTime? asOfDate = null);
    Task SeedPaymentDataAsync();
}