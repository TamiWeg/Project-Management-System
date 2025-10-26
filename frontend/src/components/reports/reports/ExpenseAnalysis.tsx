import React, { useEffect } from 'react';
import { useReportContext } from '../../../contexts/ReportContext';

const ExpenseAnalysis: React.FC = () => {
  const { expenseReport, loadExpenseAnalysis, filter, loading } = useReportContext();

  useEffect(() => {
    loadExpenseAnalysis(filter);
  }, [filter, loadExpenseAnalysis]);

  if (loading || !expenseReport) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>טוען ניתוח הוצאות...</p>
      </div>
    );
  }

  return (
    <div className="expense-analysis">
      <h2>ניתוח הוצאות</h2>
      <p>דוח הוצאות מפורט יוצג כאן</p>
    </div>
  );
};

export default ExpenseAnalysis;