import React, { useEffect } from 'react';
import { useReportContext } from '../../../contexts/ReportContext';

const CashFlowForecast: React.FC = () => {
  const { cashFlowReport, loadCashFlowForecast, loading } = useReportContext();

  useEffect(() => {
    loadCashFlowForecast(6);
  }, [loadCashFlowForecast]);

  if (loading || !cashFlowReport) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>טוען תחזית תזרים מזומנים...</p>
      </div>
    );
  }

  return (
    <div className="cash-flow-forecast">
      <h2>תחזית תזרים מזומנים</h2>
      <p>תחזית תזרים מזומנים ל-6 חודשים קדימה תוצג כאן</p>
    </div>
  );
};

export default CashFlowForecast;