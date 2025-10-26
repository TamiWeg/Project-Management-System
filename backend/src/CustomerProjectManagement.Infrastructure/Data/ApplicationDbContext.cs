using Microsoft.EntityFrameworkCore;
using CustomerProjectManagement.Domain.Entities;

namespace CustomerProjectManagement.Infrastructure.Data;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<Customer> Customers { get; set; }
    public DbSet<Contact> Contacts { get; set; }
    public DbSet<Employee> Employees { get; set; }
    public DbSet<SalaryRecord> SalaryRecords { get; set; }
    public DbSet<Project> Projects { get; set; }
    public DbSet<ProjectEmployee> ProjectEmployees { get; set; }
    public DbSet<Payment> Payments { get; set; }
    public DbSet<MonthlyCharge> MonthlyCharges { get; set; }
    public DbSet<Expense> Expenses { get; set; }
    public DbSet<ExpenseAttachment> ExpenseAttachments { get; set; }
    public DbSet<BillingTypeDefinition> BillingTypeDefinitions { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Customer>(entity =>
        {
            entity.HasKey(e => e.Id);
            
            entity.Property(e => e.CustomerName)
                .IsRequired()
                .HasMaxLength(200);
            
            entity.Property(e => e.Phone)
                .HasMaxLength(50);
            
            entity.Property(e => e.Email)
                .HasMaxLength(100);
            
            entity.Property(e => e.Notes)
                .HasMaxLength(2000);
            
            entity.Property(e => e.DriveLink)
                .HasMaxLength(500);
            
            entity.Property(e => e.GithubLink)
                .HasMaxLength(500);
            
            entity.Property(e => e.ServerUrl)
                .HasMaxLength(500);
            
            entity.Property(e => e.DatabaseName)
                .HasMaxLength(200);
            
            entity.Property(e => e.Status)
                .IsRequired();
            
            entity.Property(e => e.IsDeleted)
                .IsRequired()
                .HasDefaultValue(false);
            
            entity.HasQueryFilter(e => !e.IsDeleted);
        });

        modelBuilder.Entity<Contact>(entity =>
        {
            entity.HasKey(e => e.Id);
            
            entity.Property(e => e.Name)
                .IsRequired()
                .HasMaxLength(200);
            
            entity.Property(e => e.Phone)
                .HasMaxLength(50);
            
            entity.Property(e => e.Email)
                .HasMaxLength(100);
            
            entity.Property(e => e.Role)
                .HasMaxLength(100);
            
            entity.Property(e => e.Notes)
                .HasMaxLength(500);
            
            entity.HasOne(e => e.Customer)
                .WithMany(c => c.Contacts)
                .HasForeignKey(e => e.CustomerId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Employee>(entity =>
        {
            entity.HasKey(e => e.Id);
            
            entity.Property(e => e.EmployeeName)
                .IsRequired()
                .HasMaxLength(200);
            
            entity.Property(e => e.Email)
                .HasMaxLength(100);
            
            entity.Property(e => e.Phone)
                .HasMaxLength(50);
            
            entity.Property(e => e.Address)
                .HasMaxLength(500);
            
            entity.Property(e => e.StartDate)
                .IsRequired();
            
            entity.Property(e => e.Status)
                .IsRequired();
            
            entity.Property(e => e.IsDeleted)
                .IsRequired()
                .HasDefaultValue(false);
            
            entity.HasQueryFilter(e => !e.IsDeleted);
        });

        modelBuilder.Entity<SalaryRecord>(entity =>
        {
            entity.HasKey(e => e.Id);
            
            entity.Property(e => e.PaymentType)
                .IsRequired();
            
            entity.Property(e => e.Amount)
                .IsRequired()
                .HasColumnType("decimal(18,2)");
            
            entity.Property(e => e.StartDate)
                .IsRequired();
            
            entity.Property(e => e.Comments)
                .HasMaxLength(1000);
            
            entity.Property(e => e.IsActive)
                .IsRequired()
                .HasDefaultValue(true);
            
            entity.HasOne(e => e.Employee)
                .WithMany(emp => emp.SalaryRecords)
                .HasForeignKey(e => e.EmployeeId)
                .OnDelete(DeleteBehavior.Cascade);
            
            entity.HasIndex(e => new { e.EmployeeId, e.StartDate, e.IsActive })
                .HasDatabaseName("IX_SalaryRecord_Employee_StartDate_Active");
        });

        modelBuilder.Entity<Project>(entity =>
        {
            entity.HasKey(e => e.Id);
            
            entity.Property(e => e.ProjectName)
                .IsRequired()
                .HasMaxLength(200);
            
            entity.Property(e => e.Description)
                .HasMaxLength(2000);
            
            entity.Property(e => e.Status)
                .IsRequired();
            
            entity.Property(e => e.ClosingAmount)
                .HasColumnType("decimal(18,2)");
            
            entity.Property(e => e.ClosingComments)
                .HasMaxLength(1000);
            
            entity.Property(e => e.CreationDate)
                .IsRequired();

            // Temporarily commented out due to migration issue
            // entity.Property(e => e.QuoteAmount)
            //     .HasColumnType("decimal(18,2)");

            entity.Property(e => e.AdvanceAmount)
                .HasColumnType("decimal(18,2)");

            entity.Property(e => e.BalanceAmount)
                .HasColumnType("decimal(18,2)");
            
            entity.Property(e => e.IsDeleted)
                .IsRequired()
                .HasDefaultValue(false);
            
            entity.HasOne(e => e.Customer)
                .WithMany(c => c.Projects)
                .HasForeignKey(e => e.CustomerId)
                .OnDelete(DeleteBehavior.SetNull);
            
            entity.HasQueryFilter(e => !e.IsDeleted);
        });

        modelBuilder.Entity<ProjectEmployee>(entity =>
        {
            entity.HasKey(e => e.Id);
            
            entity.Property(e => e.Hours)
                .IsRequired()
                .HasColumnType("decimal(18,2)");
            
            entity.Property(e => e.HourlyRate)
                .HasColumnType("decimal(18,2)");
            
            entity.Property(e => e.Notes)
                .HasMaxLength(500);
            
            entity.HasOne(e => e.Project)
                .WithMany(p => p.ProjectEmployees)
                .HasForeignKey(e => e.ProjectId)
                .OnDelete(DeleteBehavior.Cascade);
            
            entity.HasOne(e => e.Employee)
                .WithMany(emp => emp.ProjectEmployees)
                .HasForeignKey(e => e.EmployeeId)
                .OnDelete(DeleteBehavior.Cascade);
            
            entity.HasIndex(e => new { e.ProjectId, e.EmployeeId })
                .HasDatabaseName("IX_ProjectEmployee_Project_Employee");
        });

        modelBuilder.Entity<Payment>(entity =>
        {
            entity.HasKey(e => e.Id);
            
            entity.Property(e => e.PaymentNumber)
                .IsRequired();
            
            entity.Property(e => e.ScheduledDate)
                .IsRequired();
            
            entity.Property(e => e.Amount)
                .IsRequired()
                .HasColumnType("decimal(18,2)");
            
            entity.Property(e => e.Status)
                .IsRequired();
            
            entity.Property(e => e.Comments)
                .HasMaxLength(1000);
            
            entity.Property(e => e.IsDeleted)
                .IsRequired()
                .HasDefaultValue(false);
            
            entity.HasOne(e => e.Project)
                .WithMany(p => p.Payments)
                .HasForeignKey(e => e.ProjectId)
                .OnDelete(DeleteBehavior.Cascade);
            
            entity.HasQueryFilter(e => !e.IsDeleted);
            
            entity.HasIndex(e => new { e.ProjectId, e.PaymentNumber })
                .HasDatabaseName("IX_Payment_Project_PaymentNumber");
        });

        modelBuilder.Entity<MonthlyCharge>(entity =>
        {
            entity.HasKey(e => e.Id);
            
            entity.Property(e => e.BillingType)
                .IsRequired();
            
            entity.Property(e => e.CustomBillingType)
                .HasMaxLength(100);
            
            entity.Property(e => e.BillingDescription)
                .IsRequired()
                .HasMaxLength(500);
            
            entity.Property(e => e.MonthlyPricePerCustomer)
                .IsRequired()
                .HasColumnType("decimal(18,2)");
            
            entity.Property(e => e.MonthlyCostToYou)
                .IsRequired()
                .HasColumnType("decimal(18,2)");
            
            entity.Property(e => e.BillingStartDate)
                .IsRequired();
            
            entity.Property(e => e.Status)
                .IsRequired();
            
            entity.Property(e => e.Comments)
                .HasMaxLength(1000);
            
            entity.Property(e => e.IsDeleted)
                .IsRequired()
                .HasDefaultValue(false);
            
            entity.Property(e => e.CreatedAt)
                .IsRequired();
            
            entity.HasOne(e => e.Project)
                .WithMany(p => p.MonthlyCharges)
                .HasForeignKey(e => e.ProjectId)
                .OnDelete(DeleteBehavior.Cascade);
            
            entity.HasQueryFilter(e => !e.IsDeleted);
            
            entity.HasIndex(e => new { e.ProjectId, e.Status, e.BillingStartDate })
                .HasDatabaseName("IX_MonthlyCharge_Project_Status_StartDate");
        });

        modelBuilder.Entity<Expense>(entity =>
        {
            entity.HasKey(e => e.Id);

            entity.Property(e => e.ExpenseDate)
                .IsRequired();

            entity.Property(e => e.ExpenseType)
                .IsRequired();

            entity.Property(e => e.OtherExpenseType)
                .HasMaxLength(200);

            entity.Property(e => e.Description)
                .IsRequired()
                .HasMaxLength(500);

            entity.Property(e => e.Amount)
                .IsRequired()
                .HasColumnType("decimal(18,2)");

            entity.Property(e => e.Comments)
                .HasMaxLength(2000);

            entity.Property(e => e.IsAutomatic)
                .IsRequired()
                .HasDefaultValue(false);

            entity.Property(e => e.CreatedAt)
                .IsRequired();

            entity.Property(e => e.IsDeleted)
                .IsRequired()
                .HasDefaultValue(false);

            entity.HasOne(e => e.Project)
                .WithMany()
                .HasForeignKey(e => e.ProjectId)
                .OnDelete(DeleteBehavior.SetNull);

            entity.HasOne(e => e.Employee)
                .WithMany()
                .HasForeignKey(e => e.EmployeeId)
                .OnDelete(DeleteBehavior.SetNull);

            entity.HasQueryFilter(e => !e.IsDeleted);

            entity.HasIndex(e => e.ExpenseDate)
                .HasDatabaseName("IX_Expense_ExpenseDate");

            entity.HasIndex(e => e.ExpenseType)
                .HasDatabaseName("IX_Expense_ExpenseType");

            entity.HasIndex(e => e.Amount)
                .HasDatabaseName("IX_Expense_Amount");
        });

        modelBuilder.Entity<ExpenseAttachment>(entity =>
        {
            entity.HasKey(e => e.Id);

            entity.Property(e => e.FileName)
                .IsRequired()
                .HasMaxLength(255);

            entity.Property(e => e.FilePath)
                .IsRequired()
                .HasMaxLength(500);

            entity.Property(e => e.FileSize)
                .IsRequired();

            entity.Property(e => e.ContentType)
                .HasMaxLength(100);

            entity.Property(e => e.UploadedAt)
                .IsRequired();

            entity.HasOne(e => e.Expense)
                .WithMany(exp => exp.Attachments)
                .HasForeignKey(e => e.ExpenseId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasIndex(e => e.ExpenseId)
                .HasDatabaseName("IX_ExpenseAttachment_ExpenseId");
        });

        modelBuilder.Entity<BillingTypeDefinition>(entity =>
        {
            entity.HasKey(e => e.Id);

            entity.Property(e => e.Name)
                .IsRequired()
                .HasMaxLength(200);

            entity.Property(e => e.Description)
                .IsRequired()
                .HasMaxLength(500);

            entity.Property(e => e.DefaultPrice)
                .IsRequired()
                .HasColumnType("decimal(18,2)");

            entity.Property(e => e.IsActive)
                .IsRequired()
                .HasDefaultValue(true);

            entity.Property(e => e.IsDeleted)
                .IsRequired()
                .HasDefaultValue(false);

            entity.Property(e => e.CreatedAt)
                .IsRequired();

            entity.HasQueryFilter(e => !e.IsDeleted);

            entity.HasIndex(e => e.IsActive)
                .HasDatabaseName("IX_BillingTypeDefinition_IsActive");
        });
    }
}