import React, { useState, useEffect } from 'react';
import { useReportContext } from '../../contexts/ReportContext';
import ReportFilters from './ReportFilters';
import FinancialOverview from './reports/FinancialOverview';
import IncomeAnalysis from './reports/IncomeAnalysis';
import ExpenseAnalysis from './reports/ExpenseAnalysis';
import ProjectProfitability from './reports/ProjectProfitability';
import CashFlowForecast from './reports/CashFlowForecast';
import {
  FaChartLine,
  FaMoneyBillWave,
  FaWallet,
  FaProjectDiagram,
  FaChartBar,
  FaDownload,
  FaFilePdf,
  FaFileExcel,
  FaFileCsv
} from 'react-icons/fa';
import './ReportList.css';

const ReportList: React.FC = () => {
  const {
    currentReport,
    setCurrentReport,
    filter,
    setFilter,
    loading,
    error,
    exportReport
  } = useReportContext();

  const [exportMenuOpen, setExportMenuOpen] = useState(false);

  const reportTypes = [
    {
      id: 'financial-overview',
      name: 'סקירה פיננסית',
      icon: <FaChartLine />,
      description: 'מבט כולל על המצב הפיננסי'
    },
    {
      id: 'income-analysis',
      name: 'ניתוח הכנסות',
      icon: <FaMoneyBillWave />,
      description: 'פירוט הכנסות ותקבולים'
    },
    {
      id: 'expense-analysis',
      name: 'ניתוח הוצאות',
      icon: <FaWallet />,
      description: 'פירוט הוצאות לפי קטגוריות'
    },
    {
      id: 'project-profitability',
      name: 'רווחיות פרויקטים',
      icon: <FaProjectDiagram />,
      description: 'ניתוח רווחיות לפי פרויקט'
    },
    {
      id: 'cash-flow-forecast',
      name: 'תזרים מזומנים',
      icon: <FaChartBar />,
      description: 'תחזית תזרים מזומנים'
    }
  ];

  const handleExport = async (format: string) => {
    await exportReport(currentReport, format);
    setExportMenuOpen(false);
  };

  const renderReportContent = () => {
    switch (currentReport) {
      case 'financial-overview':
        return <FinancialOverview />;
      case 'income-analysis':
        return <IncomeAnalysis />;
      case 'expense-analysis':
        return <ExpenseAnalysis />;
      case 'project-profitability':
        return <ProjectProfitability />;
      case 'cash-flow-forecast':
        return <CashFlowForecast />;
      default:
        return <FinancialOverview />;
    }
  };

  return (
    <div className="report-list-container">
      <div className="report-header">
        <h1>דוחות וניתוחים</h1>
        <div className="report-actions">
          <div className="export-menu-container">
            <button
              className="export-btn"
              onClick={() => setExportMenuOpen(!exportMenuOpen)}
              disabled={loading}
            >
              <FaDownload />
              <span>ייצא דוח</span>
            </button>
            {exportMenuOpen && (
              <div className="export-dropdown">
                <button onClick={() => handleExport('pdf')}>
                  <FaFilePdf />
                  <span>PDF</span>
                </button>
                <button onClick={() => handleExport('excel')}>
                  <FaFileExcel />
                  <span>Excel</span>
                </button>
                <button onClick={() => handleExport('csv')}>
                  <FaFileCsv />
                  <span>CSV</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="report-nav">
        {reportTypes.map((report) => (
          <button
            key={report.id}
            className={`report-nav-item ${currentReport === report.id ? 'active' : ''}`}
            onClick={() => setCurrentReport(report.id)}
          >
            <div className="report-nav-icon">{report.icon}</div>
            <div className="report-nav-content">
              <div className="report-nav-name">{report.name}</div>
              <div className="report-nav-description">{report.description}</div>
            </div>
          </button>
        ))}
      </div>

      <ReportFilters
        filter={filter}
        onFilterChange={setFilter}
        currentReport={currentReport}
      />

      {error && (
        <div className="error-message">
          <p>{error}</p>
        </div>
      )}

      {loading ? (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>טוען דוח...</p>
        </div>
      ) : (
        <div className="report-content">
          {renderReportContent()}
        </div>
      )}
    </div>
  );
};

export default ReportList;