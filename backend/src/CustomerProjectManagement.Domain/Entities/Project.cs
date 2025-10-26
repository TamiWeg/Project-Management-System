using CustomerProjectManagement.Domain.Enums;

namespace CustomerProjectManagement.Domain.Entities;

public class Project
{
    public int Id { get; set; }
    public string ProjectName { get; set; } = string.Empty;
    public int? CustomerId { get; set; }
    public DateTime CreationDate { get; set; }
    public string? Description { get; set; }
    public ProjectStatus Status { get; set; }
    public decimal? ClosingAmount { get; set; }
    public DateTime? ClosingDate { get; set; }
    public string? ClosingComments { get; set; }
    public decimal? QuoteAmount { get; set; }
    public bool IsDeleted { get; set; }

    // Payment related fields
    public ProjectPaymentType? PaymentType { get; set; }
    public decimal? AdvanceAmount { get; set; }
    public decimal? BalanceAmount { get; set; }
    public int? NumberOfPayments { get; set; }

    // Navigation properties
    public virtual Customer? Customer { get; set; }
    public virtual ICollection<ProjectEmployee> ProjectEmployees { get; set; } = new List<ProjectEmployee>();
    public virtual ICollection<Payment> Payments { get; set; } = new List<Payment>();
    public virtual ICollection<MonthlyCharge> MonthlyCharges { get; set; } = new List<MonthlyCharge>();
}