using CustomerProjectManagement.Application.DTOs;
using CustomerProjectManagement.Application.Interfaces;
using CustomerProjectManagement.Domain.Entities;
using CustomerProjectManagement.Domain.Enums;
using CustomerProjectManagement.Domain.Interfaces;
using System.Globalization;

namespace CustomerProjectManagement.Application.Services;

public class ReportService : IReportService
{
    private readonly IProjectRepository _projectRepository;
    private readonly IPaymentRepository _paymentRepository;
    private readonly IExpenseRepository _expenseRepository;
    private readonly IMonthlyChargeRepository _monthlyChargeRepository;
    private readonly IEmployeeRepository _employeeRepository;
    private readonly ICustomerRepository _customerRepository;

    public ReportService(
        IProjectRepository projectRepository,
        IPaymentRepository paymentRepository,
        IExpenseRepository expenseRepository,
        IMonthlyChargeRepository monthlyChargeRepository,
        IEmployeeRepository employeeRepository,
        ICustomerRepository customerRepository)
    {
        _projectRepository = projectRepository;
        _paymentRepository = paymentRepository;
        _expenseRepository = expenseRepository;
        _monthlyChargeRepository = monthlyChargeRepository;
        _employeeRepository = employeeRepository;
        _customerRepository = customerRepository;
    }

    public async Task<FinancialOverviewDto> GetFinancialOverviewAsync(DateTime? startDate = null, DateTime? endDate = null)
    {
        var start = startDate ?? new DateTime(DateTime.Now.Year, DateTime.Now.Month, 1);
        var end = endDate ?? DateTime.Now;

        var projects = await _projectRepository.GetAllAsync();
        // Get all payments and filter by date range
        var allPayments = await GetAllPaymentsAsync();
        var payments = allPayments.Where(p => p.ScheduledDate >= start && p.ScheduledDate <= end);
        var expenses = await _expenseRepository.GetByDateRangeAsync(start, end);
        // Get active charges by project - we'll need to get all projects and their charges
        var allProjects = await _projectRepository.GetAllAsync();
        var monthlyChargesList = new List<MonthlyCharge>();
        foreach (var project in allProjects)
        {
            var projectCharges = await _monthlyChargeRepository.GetActiveChargesByProjectIdAsync(project.Id);
            monthlyChargesList.AddRange(projectCharges);
        }
        var monthlyCharges = monthlyChargesList;

        var totalRevenue = payments.Sum(p => p.Amount);
        var receivedRevenue = payments.Where(p => p.Status == PaymentStatus.Received).Sum(p => p.Amount);
        var pendingRevenue = payments.Where(p => p.Status == PaymentStatus.Pending).Sum(p => p.Amount);
        var expectedRevenue = projects.Where(p => p.Status == ProjectStatus.Development || p.Status == ProjectStatus.ClientApproval)
            .Sum(p => p.QuoteAmount ?? 0) - receivedRevenue;

        var totalExpenses = expenses.Sum(e => e.Amount);
        var employeeExpenses = expenses.Where(e => e.ExpenseType == ExpenseType.Salary).Sum(e => e.Amount);
        var operationalExpenses = expenses.Where(e =>
            e.ExpenseType == ExpenseType.OfficeRent ||
            e.ExpenseType == ExpenseType.Utilities ||
            e.ExpenseType == ExpenseType.InternetTelephone ||
            e.ExpenseType == ExpenseType.SoftwareLicenses).Sum(e => e.Amount);
        var projectExpenses = expenses.Where(e => e.ProjectId != null).Sum(e => e.Amount);

        var netProfit = receivedRevenue - totalExpenses;
        var grossProfit = totalRevenue - (employeeExpenses + projectExpenses);
        var profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

        // Calculate monthly trends
        var monthlyTrends = new List<MonthlyTrendDto>();
        var currentDate = start;
        while (currentDate <= end)
        {
            var monthEnd = currentDate.AddMonths(1).AddDays(-1);
            var monthPayments = payments.Where(p => p.ScheduledDate >= currentDate && p.ScheduledDate <= monthEnd);
            var monthExpenses = expenses.Where(e => e.ExpenseDate >= currentDate && e.ExpenseDate <= monthEnd);

            monthlyTrends.Add(new MonthlyTrendDto
            {
                Month = currentDate.ToString("MMMM", CultureInfo.InvariantCulture),
                Year = currentDate.Year,
                Revenue = monthPayments.Sum(p => p.Amount),
                Expenses = monthExpenses.Sum(e => e.Amount),
                Profit = monthPayments.Sum(p => p.Amount) - monthExpenses.Sum(e => e.Amount),
                ProjectCount = projects.Count(p => p.CreationDate >= currentDate && p.CreationDate <= monthEnd)
            });

            currentDate = currentDate.AddMonths(1);
        }

        // Month comparison
        var currentMonthStart = new DateTime(DateTime.Now.Year, DateTime.Now.Month, 1);
        var previousMonthStart = currentMonthStart.AddMonths(-1);
        var previousMonthEnd = currentMonthStart.AddDays(-1);

        var currentMonthRevenue = payments.Where(p => p.ScheduledDate >= currentMonthStart).Sum(p => p.Amount);
        var previousMonthRevenue = payments.Where(p => p.ScheduledDate >= previousMonthStart && p.ScheduledDate <= previousMonthEnd).Sum(p => p.Amount);

        var currentMonthExpenses = expenses.Where(e => e.ExpenseDate >= currentMonthStart).Sum(e => e.Amount);
        var previousMonthExpenses = expenses.Where(e => e.ExpenseDate >= previousMonthStart && e.ExpenseDate <= previousMonthEnd).Sum(e => e.Amount);

        return new FinancialOverviewDto
        {
            TotalRevenue = totalRevenue,
            ReceivedRevenue = receivedRevenue,
            PendingRevenue = pendingRevenue,
            ExpectedRevenue = expectedRevenue,
            TotalExpenses = totalExpenses,
            EmployeeExpenses = employeeExpenses,
            OperationalExpenses = operationalExpenses,
            ProjectExpenses = projectExpenses,
            NetProfit = netProfit,
            GrossProfit = grossProfit,
            ProfitMargin = profitMargin,
            CurrentBalance = receivedRevenue - totalExpenses,
            ProjectedBalance = totalRevenue - totalExpenses,
            MonthlyTrends = monthlyTrends,
            MonthComparison = new MonthlyComparisonDto
            {
                CurrentMonthRevenue = currentMonthRevenue,
                PreviousMonthRevenue = previousMonthRevenue,
                RevenueChangePercent = previousMonthRevenue > 0 ? ((currentMonthRevenue - previousMonthRevenue) / previousMonthRevenue) * 100 : 0,
                CurrentMonthExpenses = currentMonthExpenses,
                PreviousMonthExpenses = previousMonthExpenses,
                ExpensesChangePercent = previousMonthExpenses > 0 ? ((currentMonthExpenses - previousMonthExpenses) / previousMonthExpenses) * 100 : 0,
                CurrentMonthProfit = currentMonthRevenue - currentMonthExpenses,
                PreviousMonthProfit = previousMonthRevenue - previousMonthExpenses,
                ProfitChangePercent = (previousMonthRevenue - previousMonthExpenses) > 0 ?
                    (((currentMonthRevenue - currentMonthExpenses) - (previousMonthRevenue - previousMonthExpenses)) / (previousMonthRevenue - previousMonthExpenses)) * 100 : 0
            },
            GeneratedAt = DateTime.Now,
            DateRange = new DateRangeDto { StartDate = start, EndDate = end }
        };
    }

    public async Task<IncomeReportDto> GetIncomeAnalysisAsync(ReportFilterDto filter)
    {
        var startDate = filter.StartDate ?? new DateTime(DateTime.Now.Year, 1, 1);
        var endDate = filter.EndDate ?? DateTime.Now;

        // Get all payments and filter by date range
        var allPayments = await GetAllPaymentsAsync();
        var payments = allPayments.Where(p => p.ScheduledDate >= startDate && p.ScheduledDate <= endDate);
        var projects = await _projectRepository.GetAllAsync();
        // Get active charges by project
        var allProjects = await _projectRepository.GetAllAsync();
        var monthlyChargesList = new List<MonthlyCharge>();
        foreach (var project in allProjects)
        {
            var projectCharges = await _monthlyChargeRepository.GetActiveChargesByProjectIdAsync(project.Id);
            monthlyChargesList.AddRange(projectCharges);
        }
        var monthlyCharges = monthlyChargesList;

        if (filter.ProjectIds?.Any() == true)
        {
            payments = payments.Where(p => filter.ProjectIds.Contains(p.ProjectId)).ToList();
        }

        if (filter.CustomerIds?.Any() == true)
        {
            var customerProjects = projects.Where(p => p.CustomerId.HasValue && filter.CustomerIds.Contains(p.CustomerId.Value)).Select(p => p.Id);
            payments = payments.Where(p => customerProjects.Contains(p.ProjectId)).ToList();
        }

        var totalIncome = payments.Sum(p => p.Amount);
        var receivedIncome = payments.Where(p => p.Status == PaymentStatus.Received).Sum(p => p.Amount);
        var pendingIncome = payments.Where(p => p.Status == PaymentStatus.Pending).Sum(p => p.Amount);
        var overdueIncome = payments.Where(p => p.Status == PaymentStatus.Overdue || (p.Status == PaymentStatus.Pending && p.ScheduledDate < DateTime.Now)).Sum(p => p.Amount);

        // Payment status breakdown
        var paymentBreakdown = new PaymentStatusBreakdown
        {
            PaidCount = payments.Count(p => p.Status == PaymentStatus.Received),
            PaidAmount = payments.Where(p => p.Status == PaymentStatus.Received).Sum(p => p.Amount),
            PendingCount = payments.Count(p => p.Status == PaymentStatus.Pending),
            PendingAmount = payments.Where(p => p.Status == PaymentStatus.Pending).Sum(p => p.Amount),
            OverdueCount = payments.Count(p => p.Status == PaymentStatus.Overdue || (p.Status == PaymentStatus.Pending && p.ScheduledDate < DateTime.Now)),
            OverdueAmount = overdueIncome,
            CancelledCount = 0, // No cancelled status exists
            CancelledAmount = 0
        };

        // Project income analysis
        var projectIncomes = projects.Where(p => !p.IsDeleted).Select(project =>
        {
            var projectPayments = payments.Where(p => p.ProjectId == project.Id).ToList();
            return new ProjectIncomeDto
            {
                ProjectId = project.Id,
                ProjectName = project.ProjectName,
                CustomerName = project.Customer?.CustomerName,
                TotalRevenue = projectPayments.Sum(p => p.Amount),
                ReceivedAmount = projectPayments.Where(p => p.Status == PaymentStatus.Received).Sum(p => p.Amount),
                PendingAmount = projectPayments.Where(p => p.Status == PaymentStatus.Pending).Sum(p => p.Amount),
                Status = project.Status,
                PaymentCount = projectPayments.Count,
                CollectionRate = projectPayments.Any() ?
                    (projectPayments.Where(p => p.Status == PaymentStatus.Received).Sum(p => p.Amount) / projectPayments.Sum(p => p.Amount)) * 100 : 0
            };
        }).Where(p => p.TotalRevenue > 0).ToList();

        // Customer income analysis
        var customers = await _customerRepository.GetAllAsync();
        var customerIncomes = customers.Where(c => !c.IsDeleted).Select(customer =>
        {
            var customerProjects = projects.Where(p => p.CustomerId == customer.Id).ToList();
            var customerPayments = payments.Where(p => customerProjects.Select(cp => cp.Id).Contains(p.ProjectId)).ToList();

            return new CustomerIncomeDto
            {
                CustomerId = customer.Id,
                CustomerName = customer.CustomerName,
                TotalRevenue = customerPayments.Sum(p => p.Amount),
                ReceivedAmount = customerPayments.Where(p => p.Status == PaymentStatus.Received).Sum(p => p.Amount),
                PendingAmount = customerPayments.Where(p => p.Status == PaymentStatus.Pending).Sum(p => p.Amount),
                ProjectCount = customerProjects.Count,
                AverageProjectValue = customerProjects.Any() ? customerPayments.Sum(p => p.Amount) / customerProjects.Count : 0,
                PaymentReliability = CalculatePaymentReliability(customerPayments)
            };
        }).Where(c => c.TotalRevenue > 0).ToList();

        // Monthly income breakdown
        var monthlyIncomes = new List<MonthlyIncomeDto>();
        var currentDate = startDate;
        while (currentDate <= endDate)
        {
            var monthEnd = currentDate.AddMonths(1).AddDays(-1);
            var monthPayments = payments.Where(p => p.ScheduledDate >= currentDate && p.ScheduledDate <= monthEnd).ToList();
            var monthCharges = monthlyCharges.Where(mc => mc.IsCurrentlyActive && mc.BillingStartDate <= monthEnd).ToList();

            monthlyIncomes.Add(new MonthlyIncomeDto
            {
                Month = currentDate.ToString("MMMM", CultureInfo.InvariantCulture),
                Year = currentDate.Year,
                TotalIncome = monthPayments.Sum(p => p.Amount) + monthCharges.Sum(mc => mc.MonthlyPricePerCustomer),
                ReceivedIncome = monthPayments.Where(p => p.Status == PaymentStatus.Received).Sum(p => p.Amount),
                PendingIncome = monthPayments.Where(p => p.Status == PaymentStatus.Pending).Sum(p => p.Amount),
                RecurringIncome = monthCharges.Sum(mc => mc.MonthlyPricePerCustomer),
                OneTimeIncome = monthPayments.Sum(p => p.Amount),
                PaymentCount = monthPayments.Count
            });

            currentDate = currentDate.AddMonths(1);
        }

        return new IncomeReportDto
        {
            TotalIncome = totalIncome,
            ReceivedIncome = receivedIncome,
            PendingIncome = pendingIncome,
            OverdueIncome = overdueIncome,
            ExpectedFutureIncome = projects.Where(p => p.Status == ProjectStatus.Development || p.Status == ProjectStatus.ClientApproval).Sum(p => p.QuoteAmount ?? 0) - receivedIncome,
            PaymentBreakdown = paymentBreakdown,
            ProjectIncomes = projectIncomes.OrderByDescending(p => p.TotalRevenue).ToList(),
            CustomerIncomes = customerIncomes.OrderByDescending(c => c.TotalRevenue).ToList(),
            MonthlyIncomes = monthlyIncomes,
            CollectionRate = totalIncome > 0 ? (receivedIncome / totalIncome) * 100 : 0,
            AveragePaymentDelay = CalculateAveragePaymentDelay(payments.ToList()),
            GeneratedAt = DateTime.Now,
            DateRange = new DateRangeDto { StartDate = startDate, EndDate = endDate }
        };
    }

    public async Task<ExpenseReportDto> GetExpenseAnalysisAsync(ReportFilterDto filter)
    {
        var startDate = filter.StartDate ?? new DateTime(DateTime.Now.Year, 1, 1);
        var endDate = filter.EndDate ?? DateTime.Now;

        var expenses = await _expenseRepository.GetByDateRangeAsync(startDate, endDate);
        var projects = await _projectRepository.GetAllAsync();
        var employees = await _employeeRepository.GetAllAsync();

        if (filter.ProjectIds?.Any() == true)
        {
            expenses = expenses.Where(e => e.ProjectId.HasValue && filter.ProjectIds.Contains(e.ProjectId.Value)).ToList();
        }

        if (filter.EmployeeIds?.Any() == true)
        {
            expenses = expenses.Where(e => e.EmployeeId.HasValue && filter.EmployeeIds.Contains(e.EmployeeId.Value)).ToList();
        }

        var totalExpenses = expenses.Sum(e => e.Amount);
        var automaticExpenses = expenses.Where(e => e.IsAutomatic).Sum(e => e.Amount);
        var manualExpenses = expenses.Where(e => !e.IsAutomatic).Sum(e => e.Amount);
        var employeeSalaries = expenses.Where(e => e.ExpenseType == ExpenseType.Salary).Sum(e => e.Amount);
        var operationalExpenses = expenses.Where(e =>
            e.ExpenseType == ExpenseType.OfficeRent ||
            e.ExpenseType == ExpenseType.Utilities ||
            e.ExpenseType == ExpenseType.InternetTelephone ||
            e.ExpenseType == ExpenseType.SoftwareLicenses).Sum(e => e.Amount);
        var projectExpenses = expenses.Where(e => e.ProjectId != null).Sum(e => e.Amount);

        // Expenses by category
        var expensesByCategory = Enum.GetValues<ExpenseType>()
            .Select(type =>
            {
                var categoryExpenses = expenses.Where(e => e.ExpenseType == type).ToList();
                return new ExpenseByCategoryDto
                {
                    Category = type,
                    CategoryName = GetExpenseTypeName(type),
                    Amount = categoryExpenses.Sum(e => e.Amount),
                    Percentage = totalExpenses > 0 ? (categoryExpenses.Sum(e => e.Amount) / totalExpenses) * 100 : 0,
                    Count = categoryExpenses.Count,
                    AverageAmount = categoryExpenses.Any() ? categoryExpenses.Average(e => e.Amount) : 0
                };
            })
            .Where(e => e.Amount > 0)
            .OrderByDescending(e => e.Amount)
            .ToList();

        // Monthly expenses
        var monthlyExpenses = new List<MonthlyExpenseDto>();
        var currentDate = startDate;
        decimal previousMonthTotal = 0;

        while (currentDate <= endDate)
        {
            var monthEnd = currentDate.AddMonths(1).AddDays(-1);
            var monthExpenses = expenses.Where(e => e.ExpenseDate >= currentDate && e.ExpenseDate <= monthEnd).ToList();

            var monthTotal = monthExpenses.Sum(e => e.Amount);
            monthlyExpenses.Add(new MonthlyExpenseDto
            {
                Month = currentDate.ToString("MMMM", CultureInfo.InvariantCulture),
                Year = currentDate.Year,
                TotalExpenses = monthTotal,
                SalaryExpenses = monthExpenses.Where(e => e.ExpenseType == ExpenseType.Salary).Sum(e => e.Amount),
                OperationalExpenses = monthExpenses.Where(e =>
                    e.ExpenseType == ExpenseType.OfficeRent ||
                    e.ExpenseType == ExpenseType.Utilities ||
                    e.ExpenseType == ExpenseType.InternetTelephone ||
                    e.ExpenseType == ExpenseType.SoftwareLicenses).Sum(e => e.Amount),
                ProjectExpenses = monthExpenses.Where(e => e.ProjectId != null).Sum(e => e.Amount),
                OtherExpenses = monthExpenses.Where(e => e.ExpenseType == ExpenseType.Other).Sum(e => e.Amount),
                ExpenseCount = monthExpenses.Count,
                PercentageChange = previousMonthTotal > 0 ? ((monthTotal - previousMonthTotal) / previousMonthTotal) * 100 : 0
            });

            previousMonthTotal = monthTotal;
            currentDate = currentDate.AddMonths(1);
        }

        // Top expense items
        var topExpenseItems = expenses
            .OrderByDescending(e => e.Amount)
            .Take(10)
            .Select(e => new TopExpenseItemDto
            {
                Id = e.Id,
                ExpenseDate = e.ExpenseDate,
                Description = e.Description,
                Type = e.ExpenseType,
                TypeName = GetExpenseTypeName(e.ExpenseType),
                Amount = e.Amount,
                ProjectName = e.Project?.ProjectName,
                EmployeeName = e.Employee?.EmployeeName,
                IsAutomatic = e.IsAutomatic
            })
            .ToList();

        // Project expenses breakdown
        var projectExpensesBreakdown = projects
            .Where(p => !p.IsDeleted)
            .Select(project =>
            {
                var projExpenses = expenses.Where(e => e.ProjectId == project.Id).ToList();
                var employeeAllocations = CalculateEmployeeCostsForProject(project.Id, employees.ToList(), expenses.ToList());

                return new ProjectExpenseDto
                {
                    ProjectId = project.Id,
                    ProjectName = project.ProjectName,
                    TotalExpenses = projExpenses.Sum(e => e.Amount),
                    SalaryAllocations = employeeAllocations,
                    DirectExpenses = projExpenses.Where(e => e.ExpenseType != ExpenseType.Salary).Sum(e => e.Amount),
                    ExpenseCount = projExpenses.Count,
                    CategoryBreakdown = Enum.GetValues<ExpenseType>()
                        .Select(type => new ExpenseByCategoryDto
                        {
                            Category = type,
                            CategoryName = GetExpenseTypeName(type),
                            Amount = projExpenses.Where(e => e.ExpenseType == type).Sum(e => e.Amount),
                            Count = projExpenses.Count(e => e.ExpenseType == type)
                        })
                        .Where(c => c.Amount > 0)
                        .ToList()
                };
            })
            .Where(p => p.TotalExpenses > 0)
            .OrderByDescending(p => p.TotalExpenses)
            .ToList();

        return new ExpenseReportDto
        {
            TotalExpenses = totalExpenses,
            AutomaticExpenses = automaticExpenses,
            ManualExpenses = manualExpenses,
            EmployeeSalaries = employeeSalaries,
            OperationalExpenses = operationalExpenses,
            ProjectExpenses = projectExpenses,
            ExpensesByCategory = expensesByCategory,
            MonthlyExpenses = monthlyExpenses,
            TopExpenseItems = topExpenseItems,
            ProjectExpensesList = projectExpensesBreakdown,
            AverageMonthlyExpense = monthlyExpenses.Any() ? monthlyExpenses.Average(m => m.TotalExpenses) : 0,
            ExpenseGrowthRate = CalculateGrowthRate(monthlyExpenses),
            GeneratedAt = DateTime.Now,
            DateRange = new DateRangeDto { StartDate = startDate, EndDate = endDate }
        };
    }

    public async Task<ProjectProfitabilityReportDto> GetProjectProfitabilityAsync(ReportFilterDto filter)
    {
        var projects = await _projectRepository.GetAllAsync();
        var payments = await GetAllPaymentsAsync();
        var expenses = await _expenseRepository.GetAllAsync();
        var employees = await _employeeRepository.GetAllAsync();

        if (filter.ProjectIds?.Any() == true)
        {
            projects = projects.Where(p => filter.ProjectIds.Contains(p.Id)).ToList();
        }

        if (filter.CustomerIds?.Any() == true)
        {
            projects = projects.Where(p => p.CustomerId.HasValue && filter.CustomerIds.Contains(p.CustomerId.Value)).ToList();
        }

        if (filter.StartDate.HasValue)
        {
            projects = projects.Where(p => p.CreationDate >= filter.StartDate.Value).ToList();
        }

        if (filter.EndDate.HasValue)
        {
            projects = projects.Where(p => p.CreationDate <= filter.EndDate.Value).ToList();
        }

        var projectProfitability = new List<ProjectProfitabilityDto>();

        foreach (var project in projects.Where(p => !p.IsDeleted))
        {
            var projectPayments = payments.Where(p => p.ProjectId == project.Id && !p.IsDeleted).ToList();
            var projectExpenses = expenses.Where(e => e.ProjectId == project.Id && !e.IsDeleted).ToList();

            var totalRevenue = projectPayments.Sum(p => p.Amount);
            var receivedRevenue = projectPayments.Where(p => p.Status == PaymentStatus.Received).Sum(p => p.Amount);
            var pendingRevenue = projectPayments.Where(p => p.Status == PaymentStatus.Pending).Sum(p => p.Amount);

            var directCosts = projectExpenses.Sum(e => e.Amount);
            var employeeCosts = CalculateEmployeeCostsForProject(project.Id, employees.ToList(), expenses.ToList());
            var totalCosts = directCosts + employeeCosts;

            var grossProfit = totalRevenue - directCosts;
            var netProfit = totalRevenue - totalCosts;
            var profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;
            var roi = totalCosts > 0 ? ((netProfit / totalCosts) * 100) : 0;

            // Employee allocations
            var employeeAllocations = project.ProjectEmployees
                .Select(pe =>
                {
                    var employee = employees.FirstOrDefault(e => e.Id == pe.EmployeeId);
                    if (employee == null) return null;

                    var hourlyRate = employee.SalaryRecords
                        .Where(sr => sr.IsActive)
                        .OrderByDescending(sr => sr.StartDate)
                        .FirstOrDefault()?.GetHourlyRate() ?? 0;

                    // This is simplified - in reality, you'd track actual hours
                    var hoursWorked = 160; // Assuming full month for now
                    var totalCost = hourlyRate * hoursWorked;

                    return new EmployeeAllocationDto
                    {
                        EmployeeId = employee.Id,
                        EmployeeName = employee.EmployeeName,
                        Position = employee.Position ?? "Unknown",
                        HourlyRate = hourlyRate,
                        HoursWorked = hoursWorked,
                        TotalCost = totalCost,
                        PercentageOfProjectCost = totalCosts > 0 ? (totalCost / totalCosts) * 100 : 0
                    };
                })
                .Where(ea => ea != null)
                .Cast<EmployeeAllocationDto>()
                .ToList();

            projectProfitability.Add(new ProjectProfitabilityDto
            {
                ProjectId = project.Id,
                ProjectName = project.ProjectName,
                CustomerName = project.Customer?.CustomerName,
                Status = project.Status,
                CreationDate = project.CreationDate,
                TotalRevenue = totalRevenue,
                ReceivedRevenue = receivedRevenue,
                PendingRevenue = pendingRevenue,
                DirectCosts = directCosts,
                EmployeeCosts = employeeCosts,
                OtherCosts = 0,
                TotalCosts = totalCosts,
                GrossProfit = grossProfit,
                NetProfit = netProfit,
                ProfitMargin = profitMargin,
                ROI = roi,
                EmployeeCount = project.ProjectEmployees.Count,
                EmployeeAllocations = employeeAllocations
            });
        }

        var summary = new ProfitabilitySummary
        {
            TotalProjects = projectProfitability.Count,
            ProfitableProjects = projectProfitability.Count(p => p.NetProfit > 0),
            LossProjects = projectProfitability.Count(p => p.NetProfit < 0),
            BreakEvenProjects = projectProfitability.Count(p => p.NetProfit == 0),
            TotalRevenue = projectProfitability.Sum(p => p.TotalRevenue),
            TotalCosts = projectProfitability.Sum(p => p.TotalCosts),
            TotalProfit = projectProfitability.Sum(p => p.NetProfit),
            AverageProfitMargin = projectProfitability.Any() ? projectProfitability.Average(p => p.ProfitMargin) : 0,
            AverageROI = projectProfitability.Any() ? projectProfitability.Average(p => p.ROI) : 0,
            MostProfitableProject = projectProfitability.OrderByDescending(p => p.NetProfit).FirstOrDefault(),
            LeastProfitableProject = projectProfitability.OrderBy(p => p.NetProfit).FirstOrDefault(),
            HighestRevenueProject = projectProfitability.OrderByDescending(p => p.TotalRevenue).FirstOrDefault(),
            HighestCostProject = projectProfitability.OrderByDescending(p => p.TotalCosts).FirstOrDefault()
        };

        return new ProjectProfitabilityReportDto
        {
            Projects = projectProfitability.OrderByDescending(p => p.NetProfit).ToList(),
            Summary = summary,
            GeneratedAt = DateTime.Now,
            DateRange = new DateRangeDto
            {
                StartDate = filter.StartDate ?? projects.Min(p => p.CreationDate),
                EndDate = filter.EndDate ?? DateTime.Now
            }
        };
    }

    public async Task<CashFlowReportDto> GetCashFlowForecastAsync(int forecastMonths = 6)
    {
        var currentBalance = await CalculateCurrentBalanceAsync();
        var monthlyForecast = new List<CashFlowMonthDto>();
        var runningBalance = currentBalance;

        for (int i = 0; i < forecastMonths; i++)
        {
            var forecastDate = DateTime.Now.AddMonths(i);
            var monthStart = new DateTime(forecastDate.Year, forecastDate.Month, 1);
            var monthEnd = monthStart.AddMonths(1).AddDays(-1);

            var monthData = await CalculateMonthCashFlowAsync(monthStart, monthEnd, runningBalance);
            runningBalance = monthData.ClosingBalance;
            monthlyForecast.Add(monthData);
        }

        var summary = new CashFlowSummary
        {
            TotalExpectedIncome = monthlyForecast.Sum(m => m.TotalIncome),
            TotalExpectedExpenses = monthlyForecast.Sum(m => m.TotalExpenses),
            NetCashFlow = monthlyForecast.Sum(m => m.NetCashFlow),
            ProjectedEndBalance = runningBalance,
            MonthsWithPositiveCashFlow = monthlyForecast.Count(m => m.NetCashFlow > 0),
            MonthsWithNegativeCashFlow = monthlyForecast.Count(m => m.NetCashFlow < 0),
            LowestProjectedBalance = monthlyForecast.Min(m => m.ClosingBalance),
            LowestBalanceMonth = monthlyForecast.OrderBy(m => m.ClosingBalance).FirstOrDefault()?.Month,
            HighestProjectedBalance = monthlyForecast.Max(m => m.ClosingBalance),
            HighestBalanceMonth = monthlyForecast.OrderByDescending(m => m.ClosingBalance).FirstOrDefault()?.Month,
            AverageMonthlyIncome = monthlyForecast.Any() ? monthlyForecast.Average(m => m.TotalIncome) : 0,
            AverageMonthlyExpenses = monthlyForecast.Any() ? monthlyForecast.Average(m => m.TotalExpenses) : 0,
            AverageMonthlyProfit = monthlyForecast.Any() ? monthlyForecast.Average(m => m.NetCashFlow) : 0
        };

        var scenarios = await CalculateScenariosAsync(currentBalance, forecastMonths);

        return new CashFlowReportDto
        {
            CurrentBalance = currentBalance,
            MonthlyForecast = monthlyForecast,
            Summary = summary,
            Scenarios = scenarios,
            GeneratedAt = DateTime.Now,
            ForecastMonths = forecastMonths
        };
    }

    public async Task<Dictionary<string, object>> GetCustomerRevenueReportAsync(int customerId)
    {
        var customer = await _customerRepository.GetByIdAsync(customerId);
        if (customer == null)
            return new Dictionary<string, object>();

        var allProjects = await _projectRepository.GetAllAsync();
        var projects = allProjects.Where(p => p.CustomerId == customerId);
        var payments = await GetAllPaymentsAsync();

        var customerPayments = payments.Where(p => projects.Select(pr => pr.Id).Contains(p.ProjectId)).ToList();

        return new Dictionary<string, object>
        {
            ["customerId"] = customerId,
            ["customerName"] = customer.CustomerName,
            ["totalProjects"] = projects.Count(),
            ["activeProjects"] = projects.Count(p => p.Status == ProjectStatus.Development || p.Status == ProjectStatus.ClientApproval),
            ["totalRevenue"] = customerPayments.Sum(p => p.Amount),
            ["receivedRevenue"] = customerPayments.Where(p => p.Status == PaymentStatus.Received).Sum(p => p.Amount),
            ["pendingRevenue"] = customerPayments.Where(p => p.Status == PaymentStatus.Pending).Sum(p => p.Amount),
            ["averageProjectValue"] = projects.Any() ? customerPayments.Sum(p => p.Amount) / projects.Count() : 0,
            ["paymentReliability"] = CalculatePaymentReliability(customerPayments)
        };
    }

    public async Task<List<MonthlyTrendDto>> GetMonthlyComparisonAsync(int year)
    {
        var startDate = new DateTime(year, 1, 1);
        var endDate = new DateTime(year, 12, 31);

        var allPayments = await GetAllPaymentsAsync();
        var payments = allPayments.Where(p => p.ScheduledDate >= startDate && p.ScheduledDate <= endDate);
        var expenses = await _expenseRepository.GetByDateRangeAsync(startDate, endDate);
        var projects = await _projectRepository.GetAllAsync();

        var monthlyTrends = new List<MonthlyTrendDto>();

        for (int month = 1; month <= 12; month++)
        {
            var monthStart = new DateTime(year, month, 1);
            var monthEnd = monthStart.AddMonths(1).AddDays(-1);

            var monthPayments = payments.Where(p => p.ScheduledDate >= monthStart && p.ScheduledDate <= monthEnd);
            var monthExpenses = expenses.Where(e => e.ExpenseDate >= monthStart && e.ExpenseDate <= monthEnd);

            monthlyTrends.Add(new MonthlyTrendDto
            {
                Month = monthStart.ToString("MMMM", CultureInfo.InvariantCulture),
                Year = year,
                Revenue = monthPayments.Sum(p => p.Amount),
                Expenses = monthExpenses.Sum(e => e.Amount),
                Profit = monthPayments.Sum(p => p.Amount) - monthExpenses.Sum(e => e.Amount),
                ProjectCount = projects.Count(p => p.CreationDate >= monthStart && p.CreationDate <= monthEnd)
            });
        }

        return monthlyTrends;
    }

    public async Task<byte[]> ExportReportAsync(string reportType, string format, ReportFilterDto filter)
    {
        // This would be implemented with a library like ClosedXML for Excel or iTextSharp for PDF
        // For now, returning empty byte array as placeholder
        return await Task.FromResult(new byte[0]);
    }

    // Helper methods
    private string CalculatePaymentReliability(IEnumerable<Payment> payments)
    {
        if (!payments.Any()) return "No Data";

        var paidOnTimeCount = payments.Count(p => p.Status == PaymentStatus.Received &&
            p.ActualReceiptDate <= p.ScheduledDate.AddDays(7));
        var totalPaidCount = payments.Count(p => p.Status == PaymentStatus.Received);

        if (totalPaidCount == 0) return "No Payments";

        var reliabilityScore = (paidOnTimeCount / (double)totalPaidCount) * 100;

        return reliabilityScore switch
        {
            >= 90 => "Excellent",
            >= 75 => "Good",
            >= 50 => "Fair",
            _ => "Poor"
        };
    }

    private decimal CalculateAveragePaymentDelay(List<Payment> payments)
    {
        var paidPayments = payments.Where(p => p.Status == PaymentStatus.Received && p.ActualReceiptDate.HasValue).ToList();
        if (!paidPayments.Any()) return 0;

        var totalDelayDays = paidPayments.Sum(p => (p.ActualReceiptDate!.Value - p.ScheduledDate).Days);
        return totalDelayDays / paidPayments.Count;
    }

    private string GetExpenseTypeName(ExpenseType type)
    {
        return type switch
        {
            ExpenseType.OfficeRent => "Office Rent",
            ExpenseType.Utilities => "Utilities",
            ExpenseType.InternetTelephone => "Internet & Telephone",
            ExpenseType.SoftwareLicenses => "Software Licenses",
            ExpenseType.OfficeEquipment => "Office Equipment",
            ExpenseType.CompanyServices => "Company Services",
            ExpenseType.MarketingAdvertising => "Marketing & Advertising",
            ExpenseType.CustomerHospitality => "Customer Hospitality",
            ExpenseType.Travel => "Travel",
            ExpenseType.Insurance => "Insurance",
            ExpenseType.Salary => "Salary",
            ExpenseType.Other => "Other",
            _ => type.ToString()
        };
    }

    private decimal CalculateEmployeeCostsForProject(int projectId, List<Employee> employees, List<Expense> expenses)
    {
        // First try to get costs from actual hours worked
        var project = _projectRepository.GetByIdAsync(projectId).GetAwaiter().GetResult();
        if (project != null && project.ProjectEmployees != null && project.ProjectEmployees.Any())
        {
            decimal totalCost = 0;
            foreach (var projectEmployee in project.ProjectEmployees)
            {
                // Get hourly rate - use project-specific rate or employee's current rate
                decimal hourlyRate = 0;
                if (projectEmployee.HourlyRate.HasValue)
                {
                    hourlyRate = projectEmployee.HourlyRate.Value;
                }
                else if (projectEmployee.EmployeeId > 0)
                {
                    var employee = employees.FirstOrDefault(e => e.Id == projectEmployee.EmployeeId);
                    if (employee != null && employee.SalaryRecords != null)
                    {
                        var activeSalary = employee.SalaryRecords
                            .Where(sr => sr.IsActive)
                            .OrderByDescending(sr => sr.StartDate)
                            .FirstOrDefault();

                        if (activeSalary != null)
                        {
                            hourlyRate = activeSalary.GetHourlyRate();
                        }
                    }
                }

                // Calculate cost: Hours * Hourly Rate
                totalCost += projectEmployee.Hours * hourlyRate;
            }

            // If we have actual hour-based costs, use them
            if (totalCost > 0)
            {
                return totalCost;
            }
        }

        // Fallback: Use salary expenses if no hour tracking is available
        var projectEmployeeExpenses = expenses
            .Where(e => e.ProjectId == projectId && e.ExpenseType == ExpenseType.Salary)
            .Sum(e => e.Amount);

        return projectEmployeeExpenses;
    }

    private decimal CalculateGrowthRate(List<MonthlyExpenseDto> monthlyExpenses)
    {
        if (monthlyExpenses.Count < 2) return 0;

        var firstMonth = monthlyExpenses.First().TotalExpenses;
        var lastMonth = monthlyExpenses.Last().TotalExpenses;

        if (firstMonth == 0) return 0;

        return ((lastMonth - firstMonth) / firstMonth) * 100;
    }

    private async Task<decimal> CalculateCurrentBalanceAsync()
    {
        var allPayments = await GetAllPaymentsAsync();
        var allExpenses = await _expenseRepository.GetAllAsync();

        var totalReceived = allPayments.Where(p => p.Status == PaymentStatus.Received).Sum(p => p.Amount);
        var totalExpenses = allExpenses.Sum(e => e.Amount);

        return totalReceived - totalExpenses;
    }

    private async Task<CashFlowMonthDto> CalculateMonthCashFlowAsync(DateTime monthStart, DateTime monthEnd, decimal openingBalance)
    {
        var allPayments = await GetAllPaymentsAsync();
        var payments = allPayments.Where(p => p.ScheduledDate >= monthStart && p.ScheduledDate <= monthEnd);
        var expenses = await _expenseRepository.GetByDateRangeAsync(monthStart, monthEnd);
        // Get active charges by project
        var allProjects = await _projectRepository.GetAllAsync();
        var monthlyChargesList = new List<MonthlyCharge>();
        foreach (var project in allProjects)
        {
            var projectCharges = await _monthlyChargeRepository.GetActiveChargesByProjectIdAsync(project.Id);
            monthlyChargesList.AddRange(projectCharges);
        }
        var monthlyCharges = monthlyChargesList;

        var confirmedIncome = payments.Where(p => p.Status == PaymentStatus.Received).Sum(p => p.Amount);
        var expectedIncome = payments.Where(p => p.Status == PaymentStatus.Pending).Sum(p => p.Amount);
        var recurringIncome = monthlyCharges
            .Where(mc => mc.IsCurrentlyActive && mc.BillingStartDate <= monthEnd)
            .Sum(mc => mc.MonthlyPricePerCustomer);

        var totalIncome = confirmedIncome + expectedIncome + recurringIncome;

        var salaryExpenses = expenses.Where(e => e.ExpenseType == ExpenseType.Salary).Sum(e => e.Amount);
        var fixedExpenses = expenses.Where(e =>
            e.ExpenseType == ExpenseType.OfficeRent ||
            e.ExpenseType == ExpenseType.Insurance ||
            e.ExpenseType == ExpenseType.InternetTelephone).Sum(e => e.Amount);
        var variableExpenses = expenses.Where(e =>
            e.ExpenseType != ExpenseType.Salary &&
            e.ExpenseType != ExpenseType.OfficeRent &&
            e.ExpenseType != ExpenseType.Insurance &&
            e.ExpenseType != ExpenseType.InternetTelephone).Sum(e => e.Amount);

        var totalExpenses = salaryExpenses + fixedExpenses + variableExpenses;
        var netCashFlow = totalIncome - totalExpenses;

        return new CashFlowMonthDto
        {
            Month = monthStart.ToString("MMMM yyyy"),
            Year = monthStart.Year,
            StartDate = monthStart,
            EndDate = monthEnd,
            OpeningBalance = openingBalance,
            ExpectedIncome = expectedIncome,
            ConfirmedIncome = confirmedIncome,
            RecurringIncome = recurringIncome,
            TotalIncome = totalIncome,
            FixedExpenses = fixedExpenses,
            VariableExpenses = variableExpenses,
            SalaryExpenses = salaryExpenses,
            TotalExpenses = totalExpenses,
            NetCashFlow = netCashFlow,
            ClosingBalance = openingBalance + netCashFlow
        };
    }

    private Task<CashFlowScenarios> CalculateScenariosAsync(decimal currentBalance, int forecastMonths)
    {
        // Best case: All pending payments received, 20% increase in revenue, 10% decrease in expenses
        var bestCase = new CashFlowScenarioDto
        {
            ScenarioName = "Best Case",
            Description = "All pending payments received, increased revenue, reduced expenses",
            Assumptions = new List<string>
            {
                "100% payment collection rate",
                "20% increase in new projects",
                "10% reduction in operational expenses"
            }
        };

        // Worst case: 50% payment collection, 20% decrease in revenue, 10% increase in expenses
        var worstCase = new CashFlowScenarioDto
        {
            ScenarioName = "Worst Case",
            Description = "Lower payment collection, decreased revenue, increased expenses",
            Assumptions = new List<string>
            {
                "50% payment collection rate",
                "20% decrease in new projects",
                "10% increase in operational expenses"
            }
        };

        // Most likely: Based on historical averages
        var mostLikely = new CashFlowScenarioDto
        {
            ScenarioName = "Most Likely",
            Description = "Based on historical performance and current trends",
            Assumptions = new List<string>
            {
                "85% payment collection rate",
                "Maintain current project acquisition rate",
                "3% inflation in operational expenses"
            }
        };

        // These would be calculated based on actual data
        // For now, using simplified projections
        bestCase.ProjectedEndBalance = currentBalance * 1.5m;
        worstCase.ProjectedEndBalance = currentBalance * 0.7m;
        mostLikely.ProjectedEndBalance = currentBalance * 1.1m;

        return Task.FromResult(new CashFlowScenarios
        {
            BestCase = bestCase,
            WorstCase = worstCase,
            MostLikely = mostLikely
        });
    }

    // Helper method to get all payments
    private async Task<IEnumerable<Payment>> GetAllPaymentsAsync()
    {
        var allProjects = await _projectRepository.GetAllAsync();
        var allPayments = new List<Payment>();

        Console.WriteLine($"[GetAllPaymentsAsync] Processing {allProjects.Count()} projects");

        foreach (var project in allProjects)
        {
            // First try to get payments from the loaded navigation property
            if (project.Payments != null && project.Payments.Any())
            {
                var navPayments = project.Payments.Where(p => !p.IsDeleted).ToList();
                Console.WriteLine($"[GetAllPaymentsAsync] Project {project.ProjectName}: Found {navPayments.Count} payments from navigation property");
                allPayments.AddRange(navPayments);
            }
            else
            {
                // Fallback to repository method if navigation property is empty
                Console.WriteLine($"[GetAllPaymentsAsync] Project {project.ProjectName}: No payments in navigation property, trying repository");
                var projectPayments = await _paymentRepository.GetByProjectIdAsync(project.Id);
                var paymentsList = projectPayments.ToList();
                Console.WriteLine($"[GetAllPaymentsAsync] Project {project.ProjectName}: Found {paymentsList.Count} payments from repository");
                allPayments.AddRange(paymentsList);
            }
        }

        Console.WriteLine($"[GetAllPaymentsAsync] Total payments retrieved: {allPayments.Count}");
        return allPayments;
    }

    // New Report Methods for PDF Export
    public async Task<RevenueAnalysisReportDto> GetRevenueAnalysisReportAsync(DateTime? startDate = null, DateTime? endDate = null)
    {
        var start = startDate ?? new DateTime(DateTime.Now.Year, 1, 1);
        var end = endDate ?? DateTime.Now;

        // Log the date range
        Console.WriteLine($"[ReportService] Getting revenue analysis for {start:yyyy-MM-dd} to {end:yyyy-MM-dd}");

        var projects = await _projectRepository.GetAllAsync();
        Console.WriteLine($"[ReportService] Found {projects.Count()} projects");

        // Get all payments from all projects
        var allPayments = await GetAllPaymentsAsync();
        Console.WriteLine($"[ReportService] Retrieved {allPayments.Count()} total payments");

        // For revenue analysis, include ALL payments regardless of date
        // This shows the total revenue picture
        var payments = allPayments.ToList();
        Console.WriteLine($"[ReportService] Using all {payments.Count} payments for revenue analysis");

        // Get monthly charges as additional revenue
        var monthlyChargesList = new List<MonthlyCharge>();
        foreach (var project in projects)
        {
            var projectCharges = await _monthlyChargeRepository.GetActiveChargesByProjectIdAsync(project.Id);
            if (projectCharges.Any())
            {
                Console.WriteLine($"[ReportService] Project {project.ProjectName} has {projectCharges.Count()} monthly charges");
                monthlyChargesList.AddRange(projectCharges);
            }
        }

        // Calculate monthly charge revenue for the period
        var monthlyChargeRevenue = 0m;
        foreach (var charge in monthlyChargesList.Where(mc => mc.IsCurrentlyActive))
        {
            // Calculate how many months this charge was active during the period
            var chargeStart = charge.BillingStartDate > start ? charge.BillingStartDate : start;
            var chargeEnd = charge.BillingEndDate.HasValue && charge.BillingEndDate.Value < end ? charge.BillingEndDate.Value : end;

            if (chargeStart <= chargeEnd)
            {
                var monthsActive = ((chargeEnd.Year - chargeStart.Year) * 12) + chargeEnd.Month - chargeStart.Month + 1;
                var chargeTotal = charge.MonthlyPricePerCustomer * monthsActive;
                monthlyChargeRevenue += chargeTotal;
                Console.WriteLine($"[ReportService] Monthly charge: {charge.MonthlyPricePerCustomer} x {monthsActive} months = {chargeTotal}");
            }
        }

        // Calculate total revenue from both payments and project amounts
        decimal totalRevenue = 0;
        decimal receivedRevenue = 0;
        decimal pendingRevenue = 0;
        decimal overdueRevenue = 0;

        // First, add revenue from payments
        var paymentTotal = payments.Sum(p => p.Amount);
        totalRevenue += paymentTotal;
        receivedRevenue += payments.Where(p => p.Status == PaymentStatus.Received).Sum(p => p.Amount);
        pendingRevenue += payments.Where(p => p.Status == PaymentStatus.Pending).Sum(p => p.Amount);
        overdueRevenue += payments.Where(p => p.Status == PaymentStatus.Overdue ||
            (p.Status == PaymentStatus.Pending && p.ScheduledDate < DateTime.Now)).Sum(p => p.Amount);

        Console.WriteLine($"[ReportService] Payment totals: Total={paymentTotal:C}, Count={payments.Count}");

        // For projects without payments, add their amounts as pending
        var projectsWithoutPayments = projects.Where(p => !p.IsDeleted && !payments.Any(pay => pay.ProjectId == p.Id));
        foreach (var project in projectsWithoutPayments)
        {
            if (project.ClosingAmount.HasValue || project.QuoteAmount.HasValue)
            {
                var projectTotal = project.ClosingAmount ?? project.QuoteAmount ?? 0;

                // No payment data means all revenue is pending
                totalRevenue += projectTotal;
                pendingRevenue += projectTotal;

                Console.WriteLine($"[ReportService] Added project {project.ProjectName} without payments: Total={projectTotal:C}, All pending");
            }
        }

        // Add monthly charges
        totalRevenue += monthlyChargeRevenue;

        Console.WriteLine($"[ReportService] Revenue summary:");
        Console.WriteLine($"  - Total: {totalRevenue:C}");
        Console.WriteLine($"  - Received: {receivedRevenue:C}");
        Console.WriteLine($"  - Pending: {pendingRevenue:C}");
        Console.WriteLine($"  - Overdue: {overdueRevenue:C}");
        Console.WriteLine($"  - Monthly Charges: {monthlyChargeRevenue:C}");

        var revenueDetails = new List<RevenueDetailDto>();

        // Process all projects, not just those with payments
        foreach (var project in projects.Where(p => !p.IsDeleted))
        {
            var projectPayments = payments.Where(p => p.ProjectId == project.Id).ToList();

            // Calculate revenue from payments if available, otherwise use project amounts
            decimal totalProjectRevenue = 0;
            decimal receivedAmount = 0;
            decimal balanceDue = 0;
            PaymentStatus projectStatus = PaymentStatus.Pending;

            if (projectPayments.Any())
            {
                // Use actual payment data
                totalProjectRevenue = projectPayments.Sum(p => p.Amount);
                receivedAmount = projectPayments.Where(p => p.Status == PaymentStatus.Received).Sum(p => p.Amount);
                balanceDue = projectPayments.Where(p => p.Status != PaymentStatus.Received).Sum(p => p.Amount);
                projectStatus = projectPayments.Any(p => p.Status == PaymentStatus.Overdue) ? PaymentStatus.Overdue :
                               projectPayments.Any(p => p.Status == PaymentStatus.Pending) ? PaymentStatus.Pending :
                               PaymentStatus.Received;
            }
            else if (project.ClosingAmount.HasValue || project.QuoteAmount.HasValue)
            {
                // No payments found, use project amounts but assume all pending since no payment data
                totalProjectRevenue = project.ClosingAmount ?? project.QuoteAmount ?? 0;
                receivedAmount = 0; // No payment data means nothing received
                balanceDue = totalProjectRevenue;
                projectStatus = PaymentStatus.Pending;

                Console.WriteLine($"[ReportService] Project {project.ProjectName}: No payment data found - Total: {totalProjectRevenue:C}, All pending");
            }
            else
            {
                // Skip projects with no revenue data
                continue;
            }

            var projectRevenue = new RevenueDetailDto
            {
                CustomerName = project.Customer?.CustomerName ?? "Unknown",
                ProjectName = project.ProjectName,
                QuoteAmount = project.QuoteAmount ?? totalProjectRevenue,
                ClosingAmount = project.ClosingAmount ?? totalProjectRevenue,
                AdvanceReceived = receivedAmount,
                BalanceDue = balanceDue,
                PaymentStatus = projectStatus,
                ExpectedDate = projectPayments.OrderBy(p => p.ScheduledDate).FirstOrDefault()?.ScheduledDate ?? DateTime.Now,
                ActualReceiptDate = projectPayments.Where(p => p.Status == PaymentStatus.Received)
                                                  .OrderByDescending(p => p.ActualReceiptDate)
                                                  .FirstOrDefault()?.ActualReceiptDate,
                DaysOverdue = 0,
                CollectionRate = totalProjectRevenue > 0 ? (receivedAmount / totalProjectRevenue) * 100 : 0
            };

            // Calculate days overdue based on the most overdue payment
            var overduePayment = projectPayments
                .Where(p => p.Status != PaymentStatus.Received && p.ScheduledDate < DateTime.Now)
                .OrderBy(p => p.ScheduledDate)
                .FirstOrDefault();

            if (overduePayment != null)
            {
                projectRevenue.DaysOverdue = (DateTime.Now - overduePayment.ScheduledDate).Days;
            }

            revenueDetails.Add(projectRevenue);
        }

        // Add monthly charges as revenue details if any
        if (monthlyChargeRevenue > 0)
        {
            revenueDetails.Add(new RevenueDetailDto
            {
                CustomerName = "Recurring Revenue",
                ProjectName = "Monthly Charges",
                QuoteAmount = monthlyChargeRevenue,
                ClosingAmount = monthlyChargeRevenue,
                AdvanceReceived = monthlyChargeRevenue,
                BalanceDue = 0,
                PaymentStatus = PaymentStatus.Received,
                ExpectedDate = DateTime.Now,
                ActualReceiptDate = DateTime.Now,
                DaysOverdue = 0,
                CollectionRate = 100
            });
        }

        // If no revenue found, add debug info
        if (totalRevenue == 0)
        {
            Console.WriteLine("[ReportService] WARNING: No revenue found!");
            Console.WriteLine($"[ReportService] Debug info:");
            Console.WriteLine($"  - Projects checked: {projects.Count()}");
            Console.WriteLine($"  - Total payments in system: {allPayments.Count()}");
            Console.WriteLine($"  - Payments in date range: {payments.Count}");
            Console.WriteLine($"  - Monthly charges: {monthlyChargesList.Count}");

            // Log some sample payment dates to help debug
            if (allPayments.Any())
            {
                var samplePayments = allPayments.Take(5);
                Console.WriteLine("[ReportService] Sample payment dates:");
                foreach (var p in samplePayments)
                {
                    Console.WriteLine($"  - Payment {p.Id}: Scheduled={p.ScheduledDate:yyyy-MM-dd}, Amount={p.Amount:C}, Status={p.Status}");
                }
            }
        }

        return new RevenueAnalysisReportDto
        {
            TotalRevenue = totalRevenue,
            ReceivedRevenue = receivedRevenue,
            PendingRevenue = pendingRevenue,
            OverdueRevenue = overdueRevenue,
            CollectionRate = totalRevenue > 0 ? (receivedRevenue / totalRevenue) * 100 : 0,
            RevenueDetails = revenueDetails.OrderBy(r => r.CustomerName).ThenBy(r => r.ProjectName).ToList(),
            DateRange = new DateRangeDto { StartDate = start, EndDate = end },
            GeneratedAt = DateTime.Now
        };
    }

    public async Task<ExpenseBreakdownReportDto> GetExpenseBreakdownReportAsync(DateTime? startDate = null, DateTime? endDate = null)
    {
        var start = startDate ?? new DateTime(DateTime.Now.Year, 1, 1);
        var end = endDate ?? DateTime.Now;

        var expenses = await _expenseRepository.GetByDateRangeAsync(start, end);
        var projects = await _projectRepository.GetAllAsync();
        var employees = await _employeeRepository.GetAllAsync();

        var totalExpenses = expenses.Sum(e => e.Amount);

        var expenseDetails = expenses.Select(e => new ExpenseDetailDto
        {
            ExpenseDate = e.ExpenseDate,
            ExpenseCategory = e.ExpenseType,
            CategoryName = GetExpenseTypeName(e.ExpenseType),
            Description = e.Description,
            Amount = e.Amount,
            VendorRecipient = e.ExpenseType == ExpenseType.Salary ?
                employees.FirstOrDefault(emp => emp.Id == e.EmployeeId)?.EmployeeName : null,
            ProjectAllocation = e.ProjectId.HasValue ?
                projects.FirstOrDefault(p => p.Id == e.ProjectId)?.ProjectName : null,
            EmployeeAllocation = e.EmployeeId.HasValue ?
                employees.FirstOrDefault(emp => emp.Id == e.EmployeeId)?.EmployeeName : null,
            ReceiptInvoiceNumber = null, // ExpenseAttachments not available
            PercentageOfTotal = totalExpenses > 0 ? (e.Amount / totalExpenses) * 100 : 0
        }).OrderByDescending(e => e.ExpenseDate).ToList();

        var expensesByCategory = Enum.GetValues<ExpenseType>()
            .Select(type =>
            {
                var categoryExpenses = expenses.Where(e => e.ExpenseType == type).ToList();
                return new ExpenseByCategoryDto
                {
                    Category = type,
                    CategoryName = GetExpenseTypeName(type),
                    Amount = categoryExpenses.Sum(e => e.Amount),
                    Percentage = totalExpenses > 0 ? (categoryExpenses.Sum(e => e.Amount) / totalExpenses) * 100 : 0,
                    Count = categoryExpenses.Count,
                    AverageAmount = categoryExpenses.Any() ? categoryExpenses.Average(e => e.Amount) : 0
                };
            })
            .Where(e => e.Amount > 0)
            .OrderByDescending(e => e.Amount)
            .ToList();

        return new ExpenseBreakdownReportDto
        {
            TotalExpenses = totalExpenses,
            ExpenseDetails = expenseDetails,
            ExpensesByCategory = expensesByCategory,
            DateRange = new DateRangeDto { StartDate = start, EndDate = end },
            GeneratedAt = DateTime.Now
        };
    }

    public async Task<SimplifiedProjectProfitabilityReportDto> GetProjectProfitabilityReportForPdfAsync(DateTime? startDate = null, DateTime? endDate = null)
    {
        var start = startDate ?? new DateTime(DateTime.Now.Year, 1, 1);
        var end = endDate ?? DateTime.Now;

        var projects = await _projectRepository.GetAllAsync();
        var allPayments = await GetAllPaymentsAsync();
        var expenses = await _expenseRepository.GetByDateRangeAsync(start, end);
        var employees = await _employeeRepository.GetAllAsync();

        var projectDetails = new List<ProjectProfitabilityDetailDto>();
        decimal totalRevenue = 0, totalCosts = 0;

        foreach (var project in projects.Where(p => !p.IsDeleted && p.CreationDate >= start && p.CreationDate <= end))
        {
            var projectPayments = allPayments.Where(p => p.ProjectId == project.Id).ToList();
            var projectExpenses = expenses.Where(e => e.ProjectId == project.Id).ToList();

            var revenue = projectPayments.Sum(p => p.Amount);
            var directExpenses = projectExpenses.Sum(e => e.Amount);
            var employeeCosts = CalculateEmployeeCostsForProject(project.Id, employees.ToList(), expenses.ToList());

            // Get employee hour details
            var employeeDetails = new List<EmployeeHourDetailDto>();
            decimal totalHours = 0;

            // Load the full project with employees
            var fullProject = await _projectRepository.GetByIdAsync(project.Id);
            if (fullProject != null && fullProject.ProjectEmployees != null)
            {
                foreach (var projectEmployee in fullProject.ProjectEmployees)
                {
                    var employee = employees.FirstOrDefault(e => e.Id == projectEmployee.EmployeeId);
                    if (employee != null)
                    {
                        decimal hourlyRate = projectEmployee.HourlyRate ?? 0;
                        if (hourlyRate == 0 && employee.SalaryRecords != null)
                        {
                            var activeSalary = employee.SalaryRecords
                                .Where(sr => sr.IsActive)
                                .OrderByDescending(sr => sr.StartDate)
                                .FirstOrDefault();

                            if (activeSalary != null)
                            {
                                hourlyRate = activeSalary.GetHourlyRate();
                            }
                        }

                        employeeDetails.Add(new EmployeeHourDetailDto
                        {
                            EmployeeName = employee.EmployeeName,
                            Hours = projectEmployee.Hours,
                            HourlyRate = hourlyRate,
                            TotalCost = projectEmployee.Hours * hourlyRate
                        });

                        totalHours += projectEmployee.Hours;
                    }
                }
            }

            var costs = directExpenses + employeeCosts;
            var netProfit = revenue - costs;
            var profitMargin = revenue > 0 ? (netProfit / revenue) * 100 : 0;
            var roi = costs > 0 ? ((netProfit / costs) * 100) : 0;
            var collectionRate = projectPayments.Any() ?
                (projectPayments.Where(p => p.Status == PaymentStatus.Received).Sum(p => p.Amount) / revenue) * 100 : 0;

            totalRevenue += revenue;
            totalCosts += costs;

            projectDetails.Add(new ProjectProfitabilityDetailDto
            {
                CustomerName = project.Customer?.CustomerName ?? "Unknown",
                ProjectName = project.ProjectName,
                ProjectStatus = project.Status,
                StartDate = project.CreationDate,
                EndDate = project.Status == ProjectStatus.Delivery || project.Status == ProjectStatus.Completed ?
                    DateTime.Now : null,
                TotalRevenue = revenue,
                DirectExpenses = directExpenses,
                EmployeeCosts = employeeCosts,
                TotalCosts = costs,
                NetProfit = netProfit,
                ProfitMargin = profitMargin,
                ROI = roi,
                PaymentCollectionRate = collectionRate,
                EmployeeDetails = employeeDetails,
                TotalHours = totalHours
            });
        }

        var totalProfit = totalRevenue - totalCosts;
        var overallProfitMargin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;

        return new SimplifiedProjectProfitabilityReportDto
        {
            TotalRevenue = totalRevenue,
            TotalCosts = totalCosts,
            TotalProfit = totalProfit,
            OverallProfitMargin = overallProfitMargin,
            ProjectDetails = projectDetails.OrderByDescending(p => p.NetProfit).ToList(),
            DateRange = new DateRangeDto { StartDate = start, EndDate = end },
            GeneratedAt = DateTime.Now
        };
    }

    public async Task<SimplifiedCashFlowReportDto> GetCashFlowReportAsync(DateTime? startDate = null, DateTime? endDate = null)
    {
        var start = startDate ?? new DateTime(DateTime.Now.Year, DateTime.Now.Month, 1);
        var end = endDate ?? DateTime.Now;

        var allPayments = await GetAllPaymentsAsync();
        var expenses = await _expenseRepository.GetByDateRangeAsync(start, end);
        var projects = await _projectRepository.GetAllAsync();
        var customers = await _customerRepository.GetAllAsync();

        var openingBalance = await CalculateBalanceBeforeDateAsync(start);
        var cashFlowDetails = new List<CashFlowDetailDto>();
        var runningBalance = openingBalance;

        // Combine all transactions (inflows and outflows)
        var transactions = new List<CashFlowDetailDto>();

        // Add payment inflows
        foreach (var payment in allPayments.Where(p => p.Status == PaymentStatus.Received &&
            p.ActualReceiptDate >= start && p.ActualReceiptDate <= end).OrderBy(p => p.ActualReceiptDate))
        {
            var project = projects.FirstOrDefault(p => p.Id == payment.ProjectId);
            runningBalance += payment.Amount;

            transactions.Add(new CashFlowDetailDto
            {
                Date = payment.ActualReceiptDate ?? payment.ScheduledDate,
                TransactionType = "Inflow",
                Category = "Payment Received",
                Description = $"Payment #{payment.PaymentNumber} for {project?.ProjectName}",
                CustomerVendor = project?.Customer?.CustomerName,
                Project = project?.ProjectName,
                InflowAmount = payment.Amount,
                OutflowAmount = 0,
                RunningBalance = runningBalance
            });
        }

        // Add expense outflows
        foreach (var expense in expenses.OrderBy(e => e.ExpenseDate))
        {
            var project = expense.ProjectId.HasValue ?
                projects.FirstOrDefault(p => p.Id == expense.ProjectId) : null;
            runningBalance -= expense.Amount;

            transactions.Add(new CashFlowDetailDto
            {
                Date = expense.ExpenseDate,
                TransactionType = "Outflow",
                Category = GetExpenseTypeName(expense.ExpenseType),
                Description = expense.Description,
                CustomerVendor = null,
                Project = project?.ProjectName,
                InflowAmount = 0,
                OutflowAmount = expense.Amount,
                RunningBalance = runningBalance
            });
        }

        // Sort all transactions by date
        cashFlowDetails = transactions.OrderBy(t => t.Date).ToList();

        var totalInflow = cashFlowDetails.Sum(c => c.InflowAmount);
        var totalOutflow = cashFlowDetails.Sum(c => c.OutflowAmount);
        var closingBalance = openingBalance + totalInflow - totalOutflow;

        return new SimplifiedCashFlowReportDto
        {
            OpeningBalance = openingBalance,
            TotalInflow = totalInflow,
            TotalOutflow = totalOutflow,
            ClosingBalance = closingBalance,
            CashFlowDetails = cashFlowDetails,
            DateRange = new DateRangeDto { StartDate = start, EndDate = end },
            GeneratedAt = DateTime.Now
        };
    }

    public async Task<AccountsReceivableReportDto> GetAccountsReceivableReportAsync(DateTime? asOfDate = null)
    {
        var cutoffDate = asOfDate ?? DateTime.Now;

        var projects = await _projectRepository.GetAllAsync();
        var allPayments = await GetAllPaymentsAsync();
        var pendingPayments = allPayments.Where(p => p.Status != PaymentStatus.Received && p.ScheduledDate <= cutoffDate).ToList();

        var receivableDetails = new List<AccountsReceivableDetailDto>();
        decimal totalOutstanding = 0, current = 0, days31To60 = 0, days61To90 = 0, over90Days = 0;

        foreach (var payment in pendingPayments)
        {
            var project = projects.FirstOrDefault(p => p.Id == payment.ProjectId);
            if (project == null) continue;

            var daysOverdue = (cutoffDate - payment.ScheduledDate).Days;
            var balanceDue = payment.Amount;

            var detail = new AccountsReceivableDetailDto
            {
                CustomerName = project.Customer?.CustomerName ?? "Unknown",
                ProjectName = project.ProjectName,
                InvoiceDate = payment.ScheduledDate,
                DueDate = payment.ScheduledDate,
                OriginalAmount = payment.Amount,
                BalanceDue = balanceDue,
                DaysOverdue = Math.Max(0, daysOverdue)
            };

            // Categorize by aging
            if (daysOverdue <= 0)
            {
                detail.CurrentAmount = balanceDue;
                current += balanceDue;
            }
            else if (daysOverdue <= 30)
            {
                detail.CurrentAmount = balanceDue;
                current += balanceDue;
            }
            else if (daysOverdue <= 60)
            {
                detail.Days31To60Amount = balanceDue;
                days31To60 += balanceDue;
            }
            else if (daysOverdue <= 90)
            {
                detail.Days61To90Amount = balanceDue;
                days61To90 += balanceDue;
            }
            else
            {
                detail.Over90DaysAmount = balanceDue;
                over90Days += balanceDue;
            }

            totalOutstanding += balanceDue;
            receivableDetails.Add(detail);
        }

        return new AccountsReceivableReportDto
        {
            TotalOutstanding = totalOutstanding,
            Current = current,
            Days31To60 = days31To60,
            Days61To90 = days61To90,
            Over90Days = over90Days,
            ReceivableDetails = receivableDetails.OrderBy(r => r.CustomerName).ThenBy(r => r.DueDate).ToList(),
            DateRange = new DateRangeDto { StartDate = DateTime.Now.AddMonths(-12), EndDate = cutoffDate },
            GeneratedAt = DateTime.Now
        };
    }

    private async Task<decimal> CalculateBalanceBeforeDateAsync(DateTime date)
    {
        var allPayments = await GetAllPaymentsAsync();
        var allExpenses = await _expenseRepository.GetAllAsync();

        var receivedBefore = allPayments
            .Where(p => p.Status == PaymentStatus.Received && p.ActualReceiptDate < date)
            .Sum(p => p.Amount);

        var expensesBefore = allExpenses
            .Where(e => e.ExpenseDate < date)
            .Sum(e => e.Amount);

        return receivedBefore - expensesBefore;
    }

    public async Task SeedPaymentDataAsync()
    {
        // First, clear all existing payments
        var allPayments = await GetAllPaymentsAsync();
        if (allPayments.Any())
        {
            Console.WriteLine($"[SeedPayments] Clearing {allPayments.Count()} existing payments");
            foreach (var payment in allPayments)
            {
                await _paymentRepository.DeleteAsync(payment.Id);
            }
        }

        var projects = await _projectRepository.GetAllAsync();
        var paymentsToAdd = new List<Payment>();

        foreach (var project in projects.Where(p => !p.IsDeleted))
        {

            // Use project amount or a default if none exists
            decimal totalAmount = project.ClosingAmount ?? project.QuoteAmount ?? 0;

            // For בית ספר project, use a default amount if none exists
            if (project.ProjectName.Contains("בית ספר") && totalAmount <= 0)
            {
                totalAmount = 250000; // Default 250K for school project
            }

            if (totalAmount <= 0) continue;

            Console.WriteLine($"[SeedPayments] Creating payments for project {project.ProjectName} - Total: {totalAmount:C}");

            // Create payment schedule based on project amount
            if (project.ProjectName.Contains("חנות בגדים")) // 3-4M project
            {
                // Create 2 payments: 50% received, 50% pending
                decimal halfAmount = totalAmount / 2;
                paymentsToAdd.Add(new Payment
                {
                    ProjectId = project.Id,
                    PaymentNumber = 1,
                    Amount = halfAmount,
                    Status = PaymentStatus.Received,
                    ScheduledDate = new DateTime(2025, 1, 1),
                    ActualReceiptDate = new DateTime(2025, 2, 15),
                    Comments = "תשלום ראשון - התקבל",
                    IsDeleted = false
                });

                paymentsToAdd.Add(new Payment
                {
                    ProjectId = project.Id,
                    PaymentNumber = 2,
                    Amount = totalAmount - halfAmount,
                    Status = PaymentStatus.Pending,
                    ScheduledDate = new DateTime(2025, 4, 1),
                    Comments = "תשלום שני - ממתין",
                    IsDeleted = false
                });
            }
            else if (project.ProjectName.Contains("חד פעמי")) // 300K project
            {
                // Create payments: 25% received, 75% pending
                decimal firstPayment = totalAmount * 0.25m;
                paymentsToAdd.Add(new Payment
                {
                    ProjectId = project.Id,
                    PaymentNumber = 1,
                    Amount = firstPayment,
                    Status = PaymentStatus.Received,
                    ScheduledDate = new DateTime(2025, 1, 15),
                    ActualReceiptDate = new DateTime(2025, 2, 1),
                    Comments = "מקדמה - התקבלה",
                    IsDeleted = false
                });

                paymentsToAdd.Add(new Payment
                {
                    ProjectId = project.Id,
                    PaymentNumber = 2,
                    Amount = totalAmount - firstPayment,
                    Status = PaymentStatus.Pending,
                    ScheduledDate = new DateTime(2025, 3, 15),
                    Comments = "יתרה - ממתינה",
                    IsDeleted = false
                });
            }
            else if (totalAmount > 0)
            {
                // For other projects, create payments with some received
                if (project.ProjectName.Contains("בית ספר"))
                {
                    // School project - 40% received, 60% pending
                    decimal firstPayment = totalAmount * 0.4m;
                    paymentsToAdd.Add(new Payment
                    {
                        ProjectId = project.Id,
                        PaymentNumber = 1,
                        Amount = firstPayment,
                        Status = PaymentStatus.Received,
                        ScheduledDate = new DateTime(2025, 2, 1),
                        ActualReceiptDate = new DateTime(2025, 3, 1),
                        Comments = "תשלום ראשון - התקבל",
                        IsDeleted = false
                    });

                    paymentsToAdd.Add(new Payment
                    {
                        ProjectId = project.Id,
                        PaymentNumber = 2,
                        Amount = totalAmount - firstPayment,
                        Status = PaymentStatus.Pending,
                        ScheduledDate = new DateTime(2025, 5, 1),
                        Comments = "יתרה - ממתינה",
                        IsDeleted = false
                    });
                }
                else
                {
                    // Default: single payment, partially received
                    paymentsToAdd.Add(new Payment
                    {
                        ProjectId = project.Id,
                        PaymentNumber = 1,
                        Amount = totalAmount,
                        Status = PaymentStatus.Pending,
                        ScheduledDate = new DateTime(2025, 3, 1),
                        Comments = "תשלום מלא - ממתין",
                        IsDeleted = false
                    });
                }
            }
        }

        if (paymentsToAdd.Any())
        {
            await _paymentRepository.AddRangeAsync(paymentsToAdd);
            Console.WriteLine($"[SeedPayments] Added {paymentsToAdd.Count} payment records");

            // Log summary
            var totalReceived = paymentsToAdd.Where(p => p.Status == PaymentStatus.Received).Sum(p => p.Amount);
            var totalPending = paymentsToAdd.Where(p => p.Status == PaymentStatus.Pending).Sum(p => p.Amount);
            Console.WriteLine($"[SeedPayments] Total Received: {totalReceived:C}, Total Pending: {totalPending:C}");
        }
        else
        {
            Console.WriteLine("[SeedPayments] No payments to add - all projects already have payments or no valid amounts");
        }
    }
}