import api from './api';
import type {
  ReportFilter,
  FinancialOverview,
  IncomeReport,
  ExpenseReport,
  ProjectProfitabilityReport,
  CashFlowReport,
  MonthlyTrend
} from '../types/report.types';

class ReportService {
  async getFinancialOverview(startDate?: string, endDate?: string): Promise<FinancialOverview> {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);

    const response = await api.get(`/report/financial-overview?${params.toString()}`);
    return response.data;
  }

  async getIncomeAnalysis(filter: ReportFilter): Promise<IncomeReport> {
    const response = await api.post('/report/income-analysis', filter);
    return response.data;
  }

  async getExpenseAnalysis(filter: ReportFilter): Promise<ExpenseReport> {
    const response = await api.post('/report/expense-analysis', filter);
    return response.data;
  }

  async getProjectProfitability(filter: ReportFilter): Promise<ProjectProfitabilityReport> {
    const response = await api.post('/report/project-profitability', filter);
    return response.data;
  }

  async getCashFlowForecast(forecastMonths: number = 6): Promise<CashFlowReport> {
    const response = await api.get(`/report/cash-flow-forecast?forecastMonths=${forecastMonths}`);
    return response.data;
  }

  async getCustomerRevenue(customerId: number): Promise<any> {
    const response = await api.get(`/report/customer-revenue/${customerId}`);
    return response.data;
  }

  async getMonthlyComparison(year: number): Promise<MonthlyTrend[]> {
    const response = await api.get(`/report/monthly-comparison/${year}`);
    return response.data;
  }

  async exportReport(reportType: string, format: string, filter: ReportFilter): Promise<Blob> {
    const response = await api.post(
      `/report/export/${reportType}/${format}`,
      filter,
      {
        responseType: 'blob'
      }
    );
    return response.data;
  }

  downloadReport(blob: Blob, filename: string) {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('he-IL', {
      style: 'currency',
      currency: 'ILS',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  }

  formatPercent(value: number): string {
    return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('he-IL');
  }

  getDateRange(period: 'month' | 'quarter' | 'year' | 'custom', startDate?: Date, endDate?: Date) {
    const now = new Date();
    let start: Date, end: Date;

    switch (period) {
      case 'month':
        start = new Date(now.getFullYear(), now.getMonth(), 1);
        end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        break;
      case 'quarter':
        const quarter = Math.floor(now.getMonth() / 3);
        start = new Date(now.getFullYear(), quarter * 3, 1);
        end = new Date(now.getFullYear(), quarter * 3 + 3, 0);
        break;
      case 'year':
        start = new Date(now.getFullYear(), 0, 1);
        end = new Date(now.getFullYear(), 11, 31);
        break;
      case 'custom':
        start = startDate || new Date(now.getFullYear(), now.getMonth(), 1);
        end = endDate || now;
        break;
      default:
        start = new Date(now.getFullYear(), now.getMonth(), 1);
        end = now;
    }

    return {
      startDate: start.toISOString().split('T')[0],
      endDate: end.toISOString().split('T')[0]
    };
  }
}

export default new ReportService();