import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5210/api';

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

class MonthlyChargeService {
  private axiosInstance = axios.create({
    baseURL: API_BASE_URL,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  async getById(id: number): Promise<MonthlyCharge> {
    const response = await this.axiosInstance.get<MonthlyCharge>(`/monthlycharge/${id}`);
    return response.data;
  }

  async getByProjectId(projectId: number): Promise<MonthlyCharge[]> {
    const response = await this.axiosInstance.get<MonthlyCharge[]>(`/monthlycharge/project/${projectId}`);
    return response.data;
  }

  async getActiveByProjectId(projectId: number): Promise<MonthlyCharge[]> {
    const response = await this.axiosInstance.get<MonthlyCharge[]>(`/monthlycharge/project/${projectId}/active`);
    return response.data;
  }

  async getProjectSummary(projectId: number): Promise<MonthlyChargeSummary> {
    const response = await this.axiosInstance.get<MonthlyChargeSummary>(`/monthlycharge/project/${projectId}/summary`);
    return response.data;
  }

  async create(dto: CreateMonthlyChargeDto): Promise<MonthlyCharge> {
    const response = await this.axiosInstance.post<MonthlyCharge>('/monthlycharge', dto);
    return response.data;
  }

  async update(id: number, dto: UpdateMonthlyChargeDto): Promise<MonthlyCharge> {
    const response = await this.axiosInstance.put<MonthlyCharge>(`/monthlycharge/${id}`, dto);
    return response.data;
  }

  async delete(id: number): Promise<void> {
    await this.axiosInstance.delete(`/monthlycharge/${id}`);
  }

  async deactivate(id: number): Promise<void> {
    await this.axiosInstance.post(`/monthlycharge/${id}/deactivate`);
  }

  async updateExpiredCharges(): Promise<void> {
    await this.axiosInstance.post('/monthlycharge/update-expired');
  }

  getBillingTypeOptions() {
    return [
      { value: BillingType.Server, label: 'שרת' },
      { value: BillingType.EmailService, label: 'שירות דוא"ל' },
      { value: BillingType.AIService, label: 'שירות AI' },
      { value: BillingType.SMSService, label: 'שירות SMS' },
      { value: BillingType.Other, label: 'אחר' }
    ];
  }

  getStatusOptions() {
    return [
      { value: MonthlyChargeStatus.Active, label: 'פעיל' },
      { value: MonthlyChargeStatus.Inactive, label: 'לא פעיל' }
    ];
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('he-IL', {
      style: 'currency',
      currency: 'ILS'
    }).format(amount);
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('he-IL');
  }
}

const monthlyChargeService = new MonthlyChargeService();

export default monthlyChargeService;