using CustomerProjectManagement.Application.DTOs;

namespace CustomerProjectManagement.Application.Interfaces;

public interface IPaymentService
{
    Task<IEnumerable<PaymentDto>> GetPaymentsByProjectIdAsync(int projectId);
    Task<PaymentDto?> GetPaymentByIdAsync(int id);
    Task<PaymentDto> CreatePaymentAsync(CreatePaymentDto dto);
    Task<PaymentDto> UpdatePaymentAsync(int id, UpdatePaymentDto dto);
    Task<bool> DeletePaymentAsync(int id);
    Task<PaymentSummaryDto> GetPaymentSummaryAsync(int projectId);
    Task<bool> SetupPaymentScheduleAsync(PaymentSettingsDto settings);
    Task<bool> MarkPaymentAsReceivedAsync(int paymentId, DateTime receiptDate, string? comments = null);
    Task UpdateOverdueStatusesAsync();
}