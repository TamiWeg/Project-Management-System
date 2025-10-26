import React, { useEffect } from 'react';
import { useReportContext } from '../../../contexts/ReportContext';

const ProjectProfitability: React.FC = () => {
  const { profitabilityReport, loadProjectProfitability, filter, loading } = useReportContext();

  useEffect(() => {
    loadProjectProfitability(filter);
  }, [filter, loadProjectProfitability]);

  if (loading || !profitabilityReport) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>טוען רווחיות פרויקטים...</p>
      </div>
    );
  }

  return (
    <div className="project-profitability">
      <h2>רווחיות פרויקטים</h2>
      <p>ניתוח רווחיות מפורט לפי פרויקט יוצג כאן</p>
    </div>
  );
};

export default ProjectProfitability;