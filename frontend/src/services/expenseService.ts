import api from './api';

export enum ExpenseType {
  OfficeRent = 1,
  Utilities = 2,
  InternetTelephone = 3,
  SoftwareLicenses = 4,
  OfficeEquipment = 5,
  CompanyServices = 6,
  MarketingAdvertising = 7,
  CustomerHospitality = 8,
  Travel = 9,
  Insurance = 10,
  Salary = 11,
  Other = 99
}

export interface ExpenseAttachment {
  id: number;
  expenseId: number;
  fileName: string;
  filePath: string;
  fileSize: number;
  contentType?: string;
  uploadedAt: string;
}

export interface Expense {
  id: number;
  expenseDate: string;
  expenseType: ExpenseType;
  expenseTypeDisplay: string;
  otherExpenseType?: string;
  description: string;
  amount: number;
  comments?: string;
  projectId?: number;
  projectName?: string;
  employeeId?: number;
  employeeName?: string;
  isAutomatic: boolean;
  createdAt: string;
  updatedAt?: string;
  attachments: ExpenseAttachment[];
}

export interface CreateExpense {
  expenseDate: string;
  expenseType: ExpenseType;
  otherExpenseType?: string;
  description: string;
  amount: number;
  comments?: string;
  projectId?: number;
}

export interface UpdateExpense {
  expenseDate: string;
  expenseType: ExpenseType;
  otherExpenseType?: string;
  description: string;
  amount: number;
  comments?: string;
  projectId?: number;
}

export interface ExpenseFilter {
  searchTerm?: string;
  startDate?: string;
  endDate?: string;
  expenseType?: ExpenseType;
  minAmount?: number;
  maxAmount?: number;
  projectId?: number;
  includeAutomatic?: boolean;
}

export interface ExpenseSummary {
  year: number;
  month?: number;
  totalManualExpenses: number;
  totalSalaries: number;
  totalExpenses: number;
  expensesByType: Record<string, number>;
  topExpenses: Expense[];
}

export interface AutomaticExpense {
  employeeId: number;
  employeeName: string;
  amount: number;
  paymentType: string;
  date: string;
}

const expenseService = {
  async getAll(): Promise<Expense[]> {
    const response = await api.get('/expense');
    return response.data;
  },

  async getById(id: number): Promise<Expense> {
    const response = await api.get(`/expense/${id}`);
    return response.data;
  },

  async search(filter: ExpenseFilter): Promise<Expense[]> {
    const response = await api.post('/expense/search', filter);
    return response.data;
  },

  async smartSearch(searchTerm: string): Promise<Expense[]> {
    const response = await api.get('/expense/smart-search', {
      params: { searchTerm }
    });
    return response.data;
  },

  async getSearchSuggestions(term: string): Promise<string[]> {
    const response = await api.get('/expense/search-suggestions', {
      params: { term }
    });
    return response.data;
  },

  async create(expense: CreateExpense): Promise<Expense> {
    const response = await api.post('/expense', expense);
    return response.data;
  },

  async update(id: number, expense: UpdateExpense): Promise<Expense> {
    const response = await api.put(`/expense/${id}`, expense);
    return response.data;
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/expense/${id}`);
  },

  async getMonthlySummary(year: number, month: number): Promise<ExpenseSummary> {
    const response = await api.get(`/expense/summary/monthly/${year}/${month}`);
    return response.data;
  },

  async getAnnualSummary(year: number): Promise<ExpenseSummary> {
    const response = await api.get(`/expense/summary/annual/${year}`);
    return response.data;
  },

  async getAutomaticExpenses(year: number, month: number): Promise<AutomaticExpense[]> {
    const response = await api.get(`/expense/automatic/${year}/${month}`);
    return response.data;
  },

  async uploadAttachment(expenseId: number, file: File): Promise<ExpenseAttachment> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post(`/expense/${expenseId}/attachment`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },

  async deleteAttachment(attachmentId: number): Promise<void> {
    await api.delete(`/expense/attachment/${attachmentId}`);
  },

  getExpenseTypeLabel(type: ExpenseType, otherType?: string): string {
    if (type === ExpenseType.Other && otherType) {
      return otherType;
    }

    const labels: Record<ExpenseType, string> = {
      [ExpenseType.OfficeRent]: 'משרדים/שכירות',
      [ExpenseType.Utilities]: 'חשמל/מים/גז',
      [ExpenseType.InternetTelephone]: 'אינטרנט/טלפון',
      [ExpenseType.SoftwareLicenses]: 'רישיונות תוכנה',
      [ExpenseType.OfficeEquipment]: 'ציוד משרדי',
      [ExpenseType.CompanyServices]: 'שירותי חברה (עו"ד, רו"ח)',
      [ExpenseType.MarketingAdvertising]: 'פרסום ושיווק',
      [ExpenseType.CustomerHospitality]: 'אירוח לקוחות',
      [ExpenseType.Travel]: 'נסיעות',
      [ExpenseType.Insurance]: 'ביטוח',
      [ExpenseType.Salary]: 'משכורות',
      [ExpenseType.Other]: 'אחר'
    };

    return labels[type] || 'לא ידוע';
  }
};

export default expenseService;