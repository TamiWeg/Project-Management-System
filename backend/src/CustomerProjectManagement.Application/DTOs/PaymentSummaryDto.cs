namespace CustomerProjectManagement.Application.DTOs;

public class PaymentSummaryDto
{
    public int ProjectId { get; set; }
    public string ProjectName { get; set; } = string.Empty;
    public decimal TotalProjectAmount { get; set; }
    public decimal TotalReceived { get; set; }
    public decimal BalanceToReceive { get; set; }
    public decimal PercentageReceived { get; set; }
    public int TotalPayments { get; set; }
    public int ReceivedPayments { get; set; }
    public int PendingPayments { get; set; }
    public int OverduePayments { get; set; }
    public DateTime? NextPaymentDate { get; set; }
    public decimal? NextPaymentAmount { get; set; }
}