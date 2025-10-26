using CustomerProjectManagement.Application.DTOs;

namespace CustomerProjectManagement.Application.Interfaces;

public interface IPdfService
{
    Task<byte[]> GenerateRevenueAnalysisReportPdf(RevenueAnalysisReportDto report);
    Task<byte[]> GenerateExpenseBreakdownReportPdf(ExpenseBreakdownReportDto report);
    Task<byte[]> GenerateProjectProfitabilityReportPdf(SimplifiedProjectProfitabilityReportDto report);
    Task<byte[]> GenerateCashFlowReportPdf(SimplifiedCashFlowReportDto report);
    Task<byte[]> GenerateAccountsReceivableReportPdf(AccountsReceivableReportDto report);
}