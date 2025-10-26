using Microsoft.EntityFrameworkCore;
using CustomerProjectManagement.Domain.Entities;
using CustomerProjectManagement.Domain.Interfaces;
using CustomerProjectManagement.Domain.Enums;
using CustomerProjectManagement.Infrastructure.Data;

namespace CustomerProjectManagement.Infrastructure.Repositories;

public class PaymentRepository : IPaymentRepository
{
    private readonly ApplicationDbContext _context;

    public PaymentRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<Payment>> GetByProjectIdAsync(int projectId)
    {
        return await _context.Payments
            .Where(p => p.ProjectId == projectId && !p.IsDeleted)
            .OrderBy(p => p.PaymentNumber)
            .ToListAsync();
    }

    public async Task<Payment?> GetByIdAsync(int id)
    {
        return await _context.Payments
            .Include(p => p.Project)
            .FirstOrDefaultAsync(p => p.Id == id && !p.IsDeleted);
    }

    public async Task<Payment> AddAsync(Payment payment)
    {
        _context.Payments.Add(payment);
        await _context.SaveChangesAsync();
        return payment;
    }

    public async Task<Payment> UpdateAsync(Payment payment)
    {
        _context.Payments.Update(payment);
        await _context.SaveChangesAsync();
        return payment;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var payment = await GetByIdAsync(id);
        if (payment == null) return false;

        payment.IsDeleted = true;
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<IEnumerable<Payment>> GetOverduePaymentsAsync()
    {
        var today = DateTime.Today;
        return await _context.Payments
            .Where(p => p.Status == PaymentStatus.Pending && 
                       p.ScheduledDate < today && 
                       !p.IsDeleted)
            .ToListAsync();
    }

    public async Task<IEnumerable<Payment>> AddRangeAsync(IEnumerable<Payment> payments)
    {
        _context.Payments.AddRange(payments);
        await _context.SaveChangesAsync();
        return payments;
    }
}