export interface ReportFilter {
  startDate?: string;
  endDate?: string;
  projectIds?: number[];
  customerIds?: number[];
  employeeIds?: number[];
  groupBy?: string;
  includeDeleted?: boolean;
}

export interface DateRange {
  startDate: string;
  endDate: string;
}

export interface FinancialOverview {
  totalRevenue: number;
  receivedRevenue: number;
  pendingRevenue: number;
  expectedRevenue: number;
  totalExpenses: number;
  employeeExpenses: number;
  operationalExpenses: number;
  projectExpenses: number;
  netProfit: number;
  grossProfit: number;
  profitMargin: number;
  currentBalance: number;
  projectedBalance: number;
  monthComparison?: MonthlyComparison;
  monthlyTrends: MonthlyTrend[];
  generatedAt: string;
  dateRange: DateRange;
}

export interface MonthlyComparison {
  currentMonthRevenue: number;
  previousMonthRevenue: number;
  revenueChangePercent: number;
  currentMonthExpenses: number;
  previousMonthExpenses: number;
  expensesChangePercent: number;
  currentMonthProfit: number;
  previousMonthProfit: number;
  profitChangePercent: number;
}

export interface MonthlyTrend {
  month: string;
  year: number;
  revenue: number;
  expenses: number;
  profit: number;
  projectCount: number;
}

export interface IncomeReport {
  totalIncome: number;
  receivedIncome: number;
  pendingIncome: number;
  overdueIncome: number;
  expectedFutureIncome: number;
  paymentBreakdown: PaymentStatusBreakdown;
  projectIncomes: ProjectIncome[];
  customerIncomes: CustomerIncome[];
  monthlyIncomes: MonthlyIncome[];
  sourceBreakdown: IncomeSourceBreakdown;
  collectionRate: number;
  averagePaymentDelay: number;
  generatedAt: string;
  dateRange: DateRange;
}

export interface PaymentStatusBreakdown {
  paidCount: number;
  paidAmount: number;
  pendingCount: number;
  pendingAmount: number;
  overdueCount: number;
  overdueAmount: number;
  cancelledCount: number;
  cancelledAmount: number;
}

export interface ProjectIncome {
  projectId: number;
  projectName: string;
  customerName?: string;
  totalRevenue: number;
  receivedAmount: number;
  pendingAmount: number;
  status: string;
  paymentCount: number;
  collectionRate: number;
}

export interface CustomerIncome {
  customerId: number;
  customerName: string;
  totalRevenue: number;
  receivedAmount: number;
  pendingAmount: number;
  projectCount: number;
  averageProjectValue: number;
  paymentReliability: string;
}

export interface MonthlyIncome {
  month: string;
  year: number;
  totalIncome: number;
  receivedIncome: number;
  pendingIncome: number;
  recurringIncome: number;
  oneTimeIncome: number;
  paymentCount: number;
}

export interface IncomeSourceBreakdown {
  projectPayments: number;
  monthlyCharges: number;
  advancePayments: number;
  otherIncome: number;
  byPaymentType: IncomeByType[];
}

export interface IncomeByType {
  type: string;
  amount: number;
  percentage: number;
  count: number;
}

export interface ExpenseReport {
  totalExpenses: number;
  automaticExpenses: number;
  manualExpenses: number;
  employeeSalaries: number;
  operationalExpenses: number;
  projectExpenses: number;
  expensesByCategory: ExpenseByCategory[];
  monthlyExpenses: MonthlyExpense[];
  topExpenseItems: TopExpenseItem[];
  projectExpenses: ProjectExpense[];
  yearComparison?: YearOverYearComparison;
  averageMonthlyExpense: number;
  expenseGrowthRate: number;
  generatedAt: string;
  dateRange: DateRange;
}

export interface ExpenseByCategory {
  category: number;
  categoryName: string;
  amount: number;
  percentage: number;
  count: number;
  averageAmount: number;
  monthOverMonthChange: number;
}

export interface MonthlyExpense {
  month: string;
  year: number;
  totalExpenses: number;
  salaryExpenses: number;
  operationalExpenses: number;
  projectExpenses: number;
  otherExpenses: number;
  expenseCount: number;
  percentageChange: number;
}

export interface TopExpenseItem {
  id: number;
  expenseDate: string;
  description: string;
  type: number;
  typeName: string;
  amount: number;
  projectName?: string;
  employeeName?: string;
  isAutomatic: boolean;
}

export interface ProjectExpense {
  projectId: number;
  projectName: string;
  totalExpenses: number;
  salaryAllocations: number;
  directExpenses: number;
  expenseCount: number;
  categoryBreakdown: ExpenseByCategory[];
}

export interface YearOverYearComparison {
  currentYear: number;
  currentYearTotal: number;
  previousYear: number;
  previousYearTotal: number;
  changeAmount: number;
  changePercent: number;
  categoryComparisons: CategoryComparison[];
}

export interface CategoryComparison {
  category: string;
  currentYearAmount: number;
  previousYearAmount: number;
  changePercent: number;
}

export interface ProjectProfitabilityReport {
  projects: ProjectProfitability[];
  summary: ProfitabilitySummary;
  monthlyBreakdown: MonthlyProfitability[];
  generatedAt: string;
  dateRange: DateRange;
}

export interface ProjectProfitability {
  projectId: number;
  projectName: string;
  customerName?: string;
  status: string;
  creationDate: string;
  totalRevenue: number;
  receivedRevenue: number;
  pendingRevenue: number;
  directCosts: number;
  employeeCosts: number;
  otherCosts: number;
  totalCosts: number;
  grossProfit: number;
  netProfit: number;
  profitMargin: number;
  roi: number;
  employeeCount: number;
  averageEmployeeCostPerHour: number;
  totalHoursWorked: number;
  employeeAllocations: EmployeeAllocation[];
  monthlyData: MonthlyProfitability[];
}

export interface EmployeeAllocation {
  employeeId: number;
  employeeName: string;
  position: string;
  hourlyRate: number;
  hoursWorked: number;
  totalCost: number;
  percentageOfProjectCost: number;
}

export interface MonthlyProfitability {
  month: string;
  year: number;
  revenue: number;
  costs: number;
  profit: number;
  profitMargin: number;
  activeProjects: number;
}

export interface ProfitabilitySummary {
  totalProjects: number;
  profitableProjects: number;
  lossProjects: number;
  breakEvenProjects: number;
  totalRevenue: number;
  totalCosts: number;
  totalProfit: number;
  averageProfitMargin: number;
  averageROI: number;
  mostProfitableProject?: ProjectProfitability;
  leastProfitableProject?: ProjectProfitability;
  highestRevenueProject?: ProjectProfitability;
  highestCostProject?: ProjectProfitability;
}

export interface CashFlowReport {
  currentBalance: number;
  monthlyForecast: CashFlowMonth[];
  summary: CashFlowSummary;
  scenarios: CashFlowScenarios;
  generatedAt: string;
  forecastMonths: number;
}

export interface CashFlowMonth {
  month: string;
  year: number;
  startDate: string;
  endDate: string;
  openingBalance: number;
  expectedIncome: number;
  confirmedIncome: number;
  recurringIncome: number;
  projectedIncome: number;
  totalIncome: number;
  fixedExpenses: number;
  variableExpenses: number;
  salaryExpenses: number;
  projectedExpenses: number;
  totalExpenses: number;
  netCashFlow: number;
  closingBalance: number;
  incomeItems: CashFlowItem[];
  expenseItems: CashFlowItem[];
}

export interface CashFlowItem {
  type: string;
  description: string;
  amount: number;
  date: string;
  source: string;
  isConfirmed: boolean;
  isRecurring: boolean;
}

export interface CashFlowSummary {
  totalExpectedIncome: number;
  totalExpectedExpenses: number;
  netCashFlow: number;
  projectedEndBalance: number;
  monthsWithPositiveCashFlow: number;
  monthsWithNegativeCashFlow: number;
  lowestProjectedBalance: number;
  lowestBalanceMonth?: string;
  highestProjectedBalance: number;
  highestBalanceMonth?: string;
  averageMonthlyIncome: number;
  averageMonthlyExpenses: number;
  averageMonthlyProfit: number;
}

export interface CashFlowScenarios {
  bestCase: CashFlowScenario;
  worstCase: CashFlowScenario;
  mostLikely: CashFlowScenario;
}

export interface CashFlowScenario {
  scenarioName: string;
  projectedEndBalance: number;
  totalIncome: number;
  totalExpenses: number;
  netCashFlow: number;
  description: string;
  assumptions: string[];
}