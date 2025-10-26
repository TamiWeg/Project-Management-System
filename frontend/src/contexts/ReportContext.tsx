import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import reportService from '../services/reportService';
import type {
  ReportFilter,
  FinancialOverview,
  IncomeReport,
  ExpenseReport,
  ProjectProfitabilityReport,
  CashFlowReport
} from '../types/report.types';

interface ReportContextType {
  // State
  currentReport: string;
  filter: ReportFilter;
  loading: boolean;
  error: string | null;

  // Report data
  financialOverview: FinancialOverview | null;
  incomeReport: IncomeReport | null;
  expenseReport: ExpenseReport | null;
  profitabilityReport: ProjectProfitabilityReport | null;
  cashFlowReport: CashFlowReport | null;

  // Actions
  setCurrentReport: (reportType: string) => void;
  setFilter: (filter: ReportFilter) => void;
  loadFinancialOverview: (startDate?: string, endDate?: string) => Promise<void>;
  loadIncomeAnalysis: (filter: ReportFilter) => Promise<void>;
  loadExpenseAnalysis: (filter: ReportFilter) => Promise<void>;
  loadProjectProfitability: (filter: ReportFilter) => Promise<void>;
  loadCashFlowForecast: (months?: number) => Promise<void>;
  exportReport: (reportType: string, format: string) => Promise<void>;
  clearReports: () => void;
}

const ReportContext = createContext<ReportContextType | undefined>(undefined);

export const useReportContext = () => {
  const context = useContext(ReportContext);
  if (!context) {
    throw new Error('useReportContext must be used within a ReportProvider');
  }
  return context;
};

interface ReportProviderProps {
  children: ReactNode;
}

export const ReportProvider: React.FC<ReportProviderProps> = ({ children }) => {
  const [currentReport, setCurrentReport] = useState<string>('financial-overview');
  const [filter, setFilter] = useState<ReportFilter>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [financialOverview, setFinancialOverview] = useState<FinancialOverview | null>(null);
  const [incomeReport, setIncomeReport] = useState<IncomeReport | null>(null);
  const [expenseReport, setExpenseReport] = useState<ExpenseReport | null>(null);
  const [profitabilityReport, setProfitabilityReport] = useState<ProjectProfitabilityReport | null>(null);
  const [cashFlowReport, setCashFlowReport] = useState<CashFlowReport | null>(null);

  const loadFinancialOverview = useCallback(async (startDate?: string, endDate?: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await reportService.getFinancialOverview(startDate, endDate);
      setFinancialOverview(data);
    } catch (err) {
      setError('Failed to load financial overview');
      console.error('Error loading financial overview:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadIncomeAnalysis = useCallback(async (reportFilter: ReportFilter) => {
    setLoading(true);
    setError(null);
    try {
      const data = await reportService.getIncomeAnalysis(reportFilter);
      setIncomeReport(data);
    } catch (err) {
      setError('Failed to load income analysis');
      console.error('Error loading income analysis:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadExpenseAnalysis = useCallback(async (reportFilter: ReportFilter) => {
    setLoading(true);
    setError(null);
    try {
      const data = await reportService.getExpenseAnalysis(reportFilter);
      setExpenseReport(data);
    } catch (err) {
      setError('Failed to load expense analysis');
      console.error('Error loading expense analysis:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadProjectProfitability = useCallback(async (reportFilter: ReportFilter) => {
    setLoading(true);
    setError(null);
    try {
      const data = await reportService.getProjectProfitability(reportFilter);
      setProfitabilityReport(data);
    } catch (err) {
      setError('Failed to load project profitability');
      console.error('Error loading project profitability:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadCashFlowForecast = useCallback(async (months: number = 6) => {
    setLoading(true);
    setError(null);
    try {
      const data = await reportService.getCashFlowForecast(months);
      setCashFlowReport(data);
    } catch (err) {
      setError('Failed to load cash flow forecast');
      console.error('Error loading cash flow forecast:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const exportReport = useCallback(async (reportType: string, format: string) => {
    setLoading(true);
    setError(null);
    try {
      const blob = await reportService.exportReport(reportType, format, filter);
      const filename = `${reportType}-${new Date().toISOString().split('T')[0]}.${format}`;
      reportService.downloadReport(blob, filename);
    } catch (err) {
      setError('Failed to export report');
      console.error('Error exporting report:', err);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  const clearReports = useCallback(() => {
    setFinancialOverview(null);
    setIncomeReport(null);
    setExpenseReport(null);
    setProfitabilityReport(null);
    setCashFlowReport(null);
    setError(null);
  }, []);

  const value: ReportContextType = {
    currentReport,
    filter,
    loading,
    error,
    financialOverview,
    incomeReport,
    expenseReport,
    profitabilityReport,
    cashFlowReport,
    setCurrentReport,
    setFilter,
    loadFinancialOverview,
    loadIncomeAnalysis,
    loadExpenseAnalysis,
    loadProjectProfitability,
    loadCashFlowForecast,
    exportReport,
    clearReports
  };

  return <ReportContext.Provider value={value}>{children}</ReportContext.Provider>;
};