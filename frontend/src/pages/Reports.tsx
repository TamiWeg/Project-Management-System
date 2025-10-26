import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaTimes, FaSync, FaDownload, FaCalendarAlt, FaChartLine, FaChartPie, FaChartBar, FaMoneyBillWave, FaClock, FaCheck, FaArrowRight, FaArrowLeft } from 'react-icons/fa';
import './Reports.css';

interface ReportType {
  id: string;
  name: string;
  description: string;
  icon: string;
  requiredParams: string[];
}

const Reports: React.FC = () => {
  const [reportTypes, setReportTypes] = useState<ReportType[]>([]);
  const [selectedReport, setSelectedReport] = useState<string>('');
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [startDate, setStartDate] = useState<string>(
    new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0]
  );
  const [endDate, setEndDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reportData, setReportData] = useState<any>(null);

  useEffect(() => {
    fetchReportTypes();
  }, []);

  const fetchReportTypes = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/report/report-types');
      // Translate report types to Hebrew
      const translatedReports = response.data.map((report: ReportType) => {
        switch(report.id) {
          case 'revenue-analysis':
            return { ...report, name: 'ניתוח הכנסות', description: 'פירוט מפורט של זרמי הכנסות' };
          case 'expense-breakdown':
            return { ...report, name: 'פירוט הוצאות', description: 'ניתוח מקיף של הוצאות' };
          case 'project-profitability':
            return { ...report, name: 'רווחיות פרויקטים', description: 'ניתוח רווח והפסד' };
          default:
            return report;
        }
      });
      setReportTypes(translatedReports);
    } catch (error) {
      console.error('Error fetching report types:', error);
      setError('כשל בטעינת סוגי הדוחות');
    }
  };

  const getIconComponent = (iconName: string) => {
    switch (iconName) {
      case 'TrendingUp':
        return <FaChartLine />;
      case 'PieChart':
        return <FaChartPie />;
      case 'BarChart':
        return <FaChartBar />;
      case 'Activity':
        return <FaMoneyBillWave />;
      case 'Clock':
        return <FaClock />;
      default:
        return <FaChartBar />;
    }
  };

  const handleReportSelect = (reportId: string) => {
    setSelectedReport(reportId);
    setReportData(null);
    setError(null);
    // Automatically move to step 2
    setCurrentStep(2);
  };

  const handleGenerateReport = async () => {
    if (!selectedReport) {
      setError('אנא בחר סוג דוח');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      let params: any = {};

      params.startDate = new Date(startDate).toISOString();
      params.endDate = new Date(endDate).toISOString();

      const response = await axios.get(
        `http://localhost:5000/api/report/${selectedReport}`,
        { params }
      );

      setReportData(response.data);
      // Move to step 3 after successful generation
      setCurrentStep(3);
    } catch (error) {
      console.error('Error generating report:', error);
      setError('כשל ביצירת הדוח');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!selectedReport) {
      setError('אנא בחר סוג דוח');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      let params: any = {};

      params.startDate = new Date(startDate).toISOString();
      params.endDate = new Date(endDate).toISOString();

      const response = await axios.get(
        `http://localhost:5000/api/report/${selectedReport}/pdf`,
        {
          params,
          responseType: 'blob'
        }
      );

      // Create a blob URL and trigger download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${selectedReport}_${new Date().toISOString().split('T')[0]}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading PDF:', error);
      setError('כשל בהורדת קובץ PDF');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number | undefined): string => {
    if (value === undefined || value === null) return '$0.00';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  };

  const formatPercentage = (value: number | undefined): string => {
    if (value === undefined || value === null) return '0%';
    return `${value.toFixed(1)}%`;
  };

  const goToStep = (step: number) => {
    if (step === 1) {
      // Reset when going back to step 1
      setReportData(null);
    }
    setCurrentStep(step);
  };

  const getSelectedReportName = () => {
    const report = reportTypes.find(r => r.id === selectedReport);
    return report ? report.name : '';
  };

  const renderStepIndicator = () => {
    const steps = [
      { number: 1, label: 'בחר דוח' },
      { number: 2, label: 'בחר תאריכים' },
      { number: 3, label: 'הורד PDF' }
    ];

    return (
      <div className="step-indicator-container">
        {steps.map((step, index) => (
          <React.Fragment key={step.number}>
            <div
              className={`step-indicator ${
                currentStep === step.number ? 'active' : ''
              } ${
                currentStep > step.number ? 'completed' : ''
              }`}
              onClick={() => {
                if (step.number === 1 || (step.number === 2 && selectedReport) || (step.number === 3 && reportData)) {
                  goToStep(step.number);
                }
              }}
            >
              <div className="step-circle">
                {currentStep > step.number ? (
                  <FaCheck />
                ) : (
                  <span>{step.number}</span>
                )}
              </div>
              <div className="step-label">{step.label}</div>
            </div>
            {index < steps.length - 1 && (
              <div className={`step-connector ${currentStep > step.number ? 'completed' : ''}`} />
            )}
          </React.Fragment>
        ))}
      </div>
    );
  };

  const renderStep1 = () => {
    return (
      <div className="step-content">
        <h2 className="step-title">בחר סוג דוח להפקה</h2>
        <div className="reports-column">
          {reportTypes.map((report) => (
            <div
              key={report.id}
              className={`report-card-narrow ${selectedReport === report.id ? 'selected' : ''}`}
              onClick={() => handleReportSelect(report.id)}
            >
              <div className="report-card-icon">
                {getIconComponent(report.icon)}
              </div>
              <div className="report-card-content">
                <h3 className="report-card-title">{report.name}</h3>
                <p className="report-card-description">{report.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderStep2 = () => {
    return (
      <div className="step-content">
        <h2 className="step-title">בחר טווח תאריכים עבור: {getSelectedReportName()}</h2>
        <div className="date-selection-container">
          <div className="date-fields-row">
            <div className="date-field">
              <label htmlFor="start-date">
                <FaCalendarAlt />
                תאריך התחלה
              </label>
              <input
                id="start-date"
                type="date"
                className="date-input"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="date-field">
              <label htmlFor="end-date">
                <FaCalendarAlt />
                תאריך סיום
              </label>
              <input
                id="end-date"
                type="date"
                className="date-input"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="step-actions">
          <button
            className="btn btn-secondary"
            onClick={() => goToStep(1)}
          >
            <FaArrowRight />
            חזור
          </button>
          <button
            className="btn btn-primary"
            onClick={handleGenerateReport}
            disabled={loading}
          >
            {loading ? <FaSync className="fa-spin" /> : <FaArrowLeft />}
            {loading ? 'מייצר דוח...' : 'צור דוח'}
          </button>
        </div>
      </div>
    );
  };

  const renderStep3 = () => {
    if (!reportData) return null;

    const renderCostBreakdown = () => {
      if (selectedReport !== 'project-profitability' || !reportData.projectDetails) return null;

      // Calculate totals from project details
      let totalDirectExpenses = 0;
      let totalEmployeeCosts = 0;
      let totalHours = 0;

      reportData.projectDetails.forEach((project: any) => {
        totalDirectExpenses += project.directExpenses || 0;
        totalEmployeeCosts += project.employeeCosts || 0;
        totalHours += project.totalHours || 0;
      });

      if (totalDirectExpenses === 0 && totalEmployeeCosts === 0) {
        // If no breakdown available, don't show
        return null;
      }

      return (
        <div className="cost-breakdown-info">
          <div>פירוט עלויות:</div>
          <div>• הוצאות ישירות: {formatCurrency(totalDirectExpenses)}</div>
          <div>• עלויות שכר עובדים: {formatCurrency(totalEmployeeCosts)}</div>
          <div>• סה"כ שעות עבודה: {totalHours.toFixed(1)} שעות</div>
          <div style={{ marginTop: '8px', fontStyle: 'italic', fontSize: '0.9em' }}>
            * העלויות מחושבות לפי שעות העבודה בפועל של הצוות על הפרויקטים
          </div>
        </div>
      );
    };

    const renderProjectDetails = () => {
      if (selectedReport !== 'project-profitability' || !reportData.projectDetails) return null;

      return (
        <div className="project-details-section" style={{ marginTop: '20px' }}>
          <h3 style={{ marginBottom: '15px' }}>פירוט לפי פרויקטים:</h3>
          {reportData.projectDetails.map((project: any, index: number) => (
            <div key={index} className="project-detail-card" style={{
              marginBottom: '20px',
              padding: '15px',
              backgroundColor: '#ffffff',
              borderRadius: '8px',
              border: '1px solid #e0e0e0'
            }}>
              <div style={{ marginBottom: '10px' }}>
                <strong>לקוח:</strong> {project.customerName}
                <span style={{ marginRight: '20px' }}><strong>פרויקט:</strong> {project.projectName}</span>
              </div>

              {project.employeeDetails && project.employeeDetails.length > 0 && (
                <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px solid #f0f0f0' }}>
                  <div style={{ fontWeight: '600', marginBottom: '8px' }}>צוות עבודה:</div>
                  {project.employeeDetails.map((employee: any, empIndex: number) => (
                    <div key={empIndex} style={{ marginRight: '20px', fontSize: '0.95em' }}>
                      • {employee.employeeName}: {employee.hours} שעות × ₪{employee.hourlyRate}/שעה = {formatCurrency(employee.totalCost)}
                    </div>
                  ))}
                  <div style={{ marginTop: '8px', fontWeight: '600' }}>
                    סה"כ שעות: {project.totalHours} | סה"כ עלויות שכר: {formatCurrency(project.employeeCosts)}
                  </div>
                </div>
              )}

              <div style={{ marginTop: '10px', display: 'flex', justifyContent: 'space-between' }}>
                <div>הכנסות: {formatCurrency(project.totalRevenue)}</div>
                <div>סה"כ עלויות: {formatCurrency(project.totalCosts)}</div>
                <div style={{ fontWeight: 'bold', color: project.netProfit >= 0 ? '#4CAF50' : '#F44336' }}>
                  רווח: {formatCurrency(project.netProfit)}
                </div>
              </div>
            </div>
          ))}
        </div>
      );
    };

    const renderCompactMetrics = () => {
      switch (selectedReport) {
        case 'revenue-analysis':
          return (
            <div className="metrics-row">
              <div className="metric-compact">
                <span className="metric-compact-label">סה"כ הכנסות</span>
                <span className="metric-compact-value">{formatCurrency(reportData.totalRevenue)}</span>
              </div>
              <div className="metric-compact">
                <span className="metric-compact-label">התקבל</span>
                <span className="metric-compact-value success">{formatCurrency(reportData.receivedRevenue)}</span>
              </div>
              <div className="metric-compact">
                <span className="metric-compact-label">ממתין</span>
                <span className="metric-compact-value warning">{formatCurrency(reportData.pendingRevenue)}</span>
              </div>
              <div className="metric-compact">
                <span className="metric-compact-label">שיעור גבייה</span>
                <span className="metric-compact-value">{formatPercentage(reportData.collectionRate)}</span>
              </div>
            </div>
          );

        case 'expense-breakdown':
          return (
            <div className="metrics-row" style={{ gridTemplateColumns: '1fr', maxWidth: '400px' }}>
              <div className="metric-compact">
                <span className="metric-compact-label">סה"כ הוצאות</span>
                <span className="metric-compact-value danger">{formatCurrency(reportData.totalExpenses)}</span>
              </div>
            </div>
          );

        case 'project-profitability':
          return (
            <div className="metrics-row">
              <div className="metric-compact">
                <span className="metric-compact-label">הכנסות</span>
                <span className="metric-compact-value">{formatCurrency(reportData.totalRevenue)}</span>
              </div>
              <div className="metric-compact">
                <span className="metric-compact-label">סה"כ עלויות</span>
                <span className="metric-compact-value danger">{formatCurrency(reportData.totalCosts)}</span>
              </div>
              <div className="metric-compact">
                <span className="metric-compact-label">רווח</span>
                <span className={`metric-compact-value ${reportData.totalProfit >= 0 ? 'success' : 'danger'}`}>
                  {formatCurrency(reportData.totalProfit)}
                </span>
              </div>
              <div className="metric-compact">
                <span className="metric-compact-label">שולי רווח</span>
                <span className="metric-compact-value">{formatPercentage(reportData.overallProfitMargin)}</span>
              </div>
            </div>
          );


        default:
          return null;
      }
    };

    return (
      <div className="step-content">
        <h2 className="step-title">תצוגה מקדימה: {getSelectedReportName()}</h2>

        <div className="report-preview-compact">
          {renderCompactMetrics()}
          {selectedReport !== 'project-profitability' && renderCostBreakdown()}
          {selectedReport !== 'project-profitability' && renderProjectDetails()}
        </div>

        <div className="step-actions">
          <button
            className="btn btn-secondary"
            onClick={() => goToStep(2)}
          >
            <FaArrowRight />
            חזור לבחירת תאריכים
          </button>
          <button
            className="btn btn-primary btn-large"
            onClick={handleDownloadPdf}
            disabled={loading}
          >
            {loading ? <FaSync className="fa-spin" /> : <FaDownload />}
            {loading ? 'מוריד...' : 'הורד דוח PDF מלא'}
          </button>
        </div>

        <div className="step-restart">
          <button
            className="btn-link"
            onClick={() => {
              setSelectedReport('');
              setReportData(null);
              goToStep(1);
            }}
          >
            התחל דוח חדש
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="reports-container">
      <div className="reports-header">
        <h1>דוחות פיננסיים</h1>
      </div>

      {error && (
        <div className="error-message">
          {error}
          <button className="error-close" onClick={() => setError(null)}>
            <FaTimes />
          </button>
        </div>
      )}

      {/* Step Indicator */}
      {renderStepIndicator()}

      {/* Loading State */}
      {loading && currentStep === 2 && (
        <div className="loading-overlay">
          <div className="loading-content">
            <div className="spinner"></div>
            <p>מייצר דוח...</p>
          </div>
        </div>
      )}

      {/* Step Content */}
      <div className="step-container">
        {currentStep === 1 && renderStep1()}
        {currentStep === 2 && renderStep2()}
        {currentStep === 3 && renderStep3()}
      </div>
    </div>
  );
};

export default Reports;