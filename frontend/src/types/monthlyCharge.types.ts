export enum BillingType {
  Server = 1,
  EmailService = 2,
  AIService = 3,
  SMSService = 4,
  Other = 5
}

export enum MonthlyChargeStatus {
  Active = 1,
  Inactive = 2
}

export interface MonthlyCharge {
  id: number;
  projectId: number;
  billingType: BillingType;
  billingTypeDisplay: string;
  customBillingType?: string;
  billingDescription: string;
  monthlyPricePerCustomer: number;
  monthlyCostToYou: number;
  billingStartDate: string;
  billingEndDate?: string;
  status: MonthlyChargeStatus;
  statusDisplay: string;
  comments?: string;
  createdAt: string;
  updatedAt?: string;
  netMonthlyProfit: number;
  profitPercentage: number;
  isCurrentlyActive: boolean;
  isFutureCharge: boolean;
}

export interface CreateMonthlyChargeDto {
  projectId: number;
  billingType: BillingType;
  customBillingType?: string;
  billingDescription: string;
  monthlyPricePerCustomer: number;
  monthlyCostToYou: number;
  billingStartDate: string;
  billingEndDate?: string;
  status?: MonthlyChargeStatus;
  comments?: string;
}

export interface UpdateMonthlyChargeDto {
  billingType: BillingType;
  customBillingType?: string;
  billingDescription: string;
  monthlyPricePerCustomer: number;
  monthlyCostToYou: number;
  billingStartDate: string;
  billingEndDate?: string;
  status: MonthlyChargeStatus;
  comments?: string;
}

export interface MonthlyChargeSummary {
  projectId: number;
  projectName: string;
  customerName?: string;
  totalMonthlyIncome: number;
  totalMonthlyCosts: number;
  netMonthlyProfit: number;
  profitPercentage: number;
  activeChargesCount: number;
  inactiveChargesCount: number;
  futureChargesCount: number;
  totalChargesCount: number;
  earliestStartDate?: string;
  latestEndDate?: string;
  billingTypeBreakdown: BillingTypeSummary[];
}

export interface BillingTypeSummary {
  billingType: string;
  count: number;
  totalIncome: number;
  totalCosts: number;
  netProfit: number;
}