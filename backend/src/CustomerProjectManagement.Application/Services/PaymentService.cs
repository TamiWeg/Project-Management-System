using CustomerProjectManagement.Application.DTOs;
using CustomerProjectManagement.Application.Interfaces;
using CustomerProjectManagement.Domain.Entities;
using CustomerProjectManagement.Domain.Enums;
using CustomerProjectManagement.Domain.Interfaces;

namespace CustomerProjectManagement.Application.Services;

public class PaymentService : IPaymentService
{
    private readonly IPaymentRepository _paymentRepository;
    private readonly IProjectRepository _projectRepository;

    public PaymentService(IPaymentRepository paymentRepository, IProjectRepository projectRepository)
    {
        _paymentRepository = paymentRepository;
        _projectRepository = projectRepository;
    }

    public async Task<IEnumerable<PaymentDto>> GetPaymentsByProjectIdAsync(int projectId)
    {
        var payments = await _paymentRepository.GetByProjectIdAsync(projectId);
        return payments.Select(MapToDto);
    }

    public async Task<PaymentDto?> GetPaymentByIdAsync(int id)
    {
        var payment = await _paymentRepository.GetByIdAsync(id);
        return payment != null ? MapToDto(payment) : null;
    }

    public async Task<PaymentDto> CreatePaymentAsync(CreatePaymentDto dto)
    {
        var payment = new Payment
        {
            ProjectId = dto.ProjectId,
            PaymentNumber = dto.PaymentNumber,
            ScheduledDate = dto.ScheduledDate,
            Amount = dto.Amount,
            Status = dto.Status,
            ActualReceiptDate = dto.ActualReceiptDate,
            Comments = dto.Comments,
            IsDeleted = false
        };

        var createdPayment = await _paymentRepository.AddAsync(payment);
        return MapToDto(createdPayment);
    }

    public async Task<PaymentDto> UpdatePaymentAsync(int id, UpdatePaymentDto dto)
    {
        var payment = await _paymentRepository.GetByIdAsync(id);
        if (payment == null)
            throw new ArgumentException($"Payment with id {id} not found");

        payment.PaymentNumber = dto.PaymentNumber;
        payment.ScheduledDate = dto.ScheduledDate;
        payment.Amount = dto.Amount;
        payment.Status = dto.Status;
        payment.ActualReceiptDate = dto.ActualReceiptDate;
        payment.Comments = dto.Comments;

        var updatedPayment = await _paymentRepository.UpdateAsync(payment);
        return MapToDto(updatedPayment);
    }

    public async Task<bool> DeletePaymentAsync(int id)
    {
        return await _paymentRepository.DeleteAsync(id);
    }

    public async Task<PaymentSummaryDto> GetPaymentSummaryAsync(int projectId)
    {
        var project = await _projectRepository.GetByIdWithDetailsAsync(projectId);
        if (project == null)
            throw new ArgumentException($"Project with id {projectId} not found");

        var payments = await _paymentRepository.GetByProjectIdAsync(projectId);

        var totalProjectAmount = project.ClosingAmount ?? 0;
        var totalReceived = payments.Where(p => p.Status == PaymentStatus.Received).Sum(p => p.Amount);
        var balanceToReceive = totalProjectAmount - totalReceived;
        var percentageReceived = totalProjectAmount > 0 ? (totalReceived / totalProjectAmount) * 100 : 0;

        var receivedPayments = payments.Count(p => p.Status == PaymentStatus.Received);
        var pendingPayments = payments.Count(p => p.Status == PaymentStatus.Pending);
        var overduePayments = payments.Count(p => p.Status == PaymentStatus.Pending && p.ScheduledDate < DateTime.Today);

        var nextPayment = payments
            .Where(p => p.Status == PaymentStatus.Pending)
            .OrderBy(p => p.ScheduledDate)
            .FirstOrDefault();

        return new PaymentSummaryDto
        {
            ProjectId = projectId,
            ProjectName = project.ProjectName,
            TotalProjectAmount = totalProjectAmount,
            TotalReceived = totalReceived,
            BalanceToReceive = balanceToReceive,
            PercentageReceived = percentageReceived,
            TotalPayments = payments.Count(),
            ReceivedPayments = receivedPayments,
            PendingPayments = pendingPayments,
            OverduePayments = overduePayments,
            NextPaymentDate = nextPayment?.ScheduledDate,
            NextPaymentAmount = nextPayment?.Amount
        };
    }

    public async Task<bool> SetupPaymentScheduleAsync(PaymentSettingsDto settings)
    {
        var project = await _projectRepository.GetByIdAsync(settings.ProjectId);
        if (project == null)
            return false;

        // Update project payment settings
        project.PaymentType = settings.PaymentType;
        project.AdvanceAmount = settings.AdvanceAmount;
        project.BalanceAmount = settings.BalanceAmount;
        project.NumberOfPayments = settings.NumberOfPayments;

        await _projectRepository.UpdateAsync(project);

        // Create payment schedule if provided
        if (settings.PaymentSchedule != null && settings.PaymentSchedule.Any())
        {
            var payments = settings.PaymentSchedule.Select(ps => new Payment
            {
                ProjectId = settings.ProjectId,
                PaymentNumber = ps.PaymentNumber,
                ScheduledDate = ps.ScheduledDate,
                Amount = ps.Amount,
                Status = PaymentStatus.Pending,
                IsDeleted = false
            }).ToList();

            await _paymentRepository.AddRangeAsync(payments);
        }

        return true;
    }

    public async Task<bool> MarkPaymentAsReceivedAsync(int paymentId, DateTime receiptDate, string? comments = null)
    {
        var payment = await _paymentRepository.GetByIdAsync(paymentId);
        if (payment == null)
            return false;

        payment.Status = PaymentStatus.Received;
        payment.ActualReceiptDate = receiptDate;
        if (!string.IsNullOrEmpty(comments))
            payment.Comments = comments;

        await _paymentRepository.UpdateAsync(payment);
        return true;
    }

    public async Task UpdateOverdueStatusesAsync()
    {
        var overduePayments = await _paymentRepository.GetOverduePaymentsAsync();
        
        foreach (var payment in overduePayments)
        {
            payment.Status = PaymentStatus.Overdue;
            await _paymentRepository.UpdateAsync(payment);
        }
    }

    private PaymentDto MapToDto(Payment payment)
    {
        return new PaymentDto
        {
            Id = payment.Id,
            ProjectId = payment.ProjectId,
            PaymentNumber = payment.PaymentNumber,
            ScheduledDate = payment.ScheduledDate,
            Amount = payment.Amount,
            Status = payment.Status,
            StatusDisplay = GetStatusDisplay(payment.Status),
            ActualReceiptDate = payment.ActualReceiptDate,
            Comments = payment.Comments
        };
    }

    private string GetStatusDisplay(PaymentStatus status)
    {
        return status switch
        {
            PaymentStatus.Pending => "ממתין",
            PaymentStatus.Received => "התקבל",
            PaymentStatus.Overdue => "באיחור",
            _ => "לא ידוע"
        };
    }
}