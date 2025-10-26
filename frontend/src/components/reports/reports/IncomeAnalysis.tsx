import React, { useEffect } from 'react';
import { useReportContext } from '../../../contexts/ReportContext';
import {
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import reportService from '../../../services/reportService';
import { FaMoneyBillWave, FaClock, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';
import './IncomeAnalysis.css';

const IncomeAnalysis: React.FC = () => {
  const { incomeReport, loadIncomeAnalysis, filter, loading } = useReportContext();

  useEffect(() => {
    loadIncomeAnalysis(filter);
  }, [filter, loadIncomeAnalysis]);

  if (loading || !incomeReport) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>טוען ניתוח הכנסות...</p>
      </div>
    );
  }

  const COLORS = ['#2ecc71', '#f39c12', '#e74c3c', '#95a5a6'];

  const paymentStatusData = [
    { name: 'שולם', value: incomeReport.paymentBreakdown.paidAmount, count: incomeReport.paymentBreakdown.paidCount },
    { name: 'ממתין', value: incomeReport.paymentBreakdown.pendingAmount, count: incomeReport.paymentBreakdown.pendingCount },
    { name: 'באיחור', value: incomeReport.paymentBreakdown.overdueAmount, count: incomeReport.paymentBreakdown.overdueCount },
    { name: 'בוטל', value: incomeReport.paymentBreakdown.cancelledAmount, count: incomeReport.paymentBreakdown.cancelledCount }
  ];

  return (
    <div className="income-analysis">
      <div className="report-title">
        <h2>ניתוח הכנסות מפורט</h2>
        <span className="report-date">
          {reportService.formatDate(incomeReport.dateRange.startDate)} -
          {reportService.formatDate(incomeReport.dateRange.endDate)}
        </span>
      </div>

      {/* Summary Cards */}
      <div className="income-summary-cards">
        <div className="summary-card total">
          <FaMoneyBillWave />
          <div>
            <div className="card-label">סך הכנסות</div>
            <div className="card-value">{reportService.formatCurrency(incomeReport.totalIncome)}</div>
          </div>
        </div>
        <div className="summary-card received">
          <FaCheckCircle />
          <div>
            <div className="card-label">התקבל</div>
            <div className="card-value">{reportService.formatCurrency(incomeReport.receivedIncome)}</div>
            <div className="card-percentage">{incomeReport.collectionRate.toFixed(1)}% נגבה</div>
          </div>
        </div>
        <div className="summary-card pending">
          <FaClock />
          <div>
            <div className="card-label">ממתין לתשלום</div>
            <div className="card-value">{reportService.formatCurrency(incomeReport.pendingIncome)}</div>
          </div>
        </div>
        <div className="summary-card overdue">
          <FaExclamationTriangle />
          <div>
            <div className="card-label">באיחור</div>
            <div className="card-value">{reportService.formatCurrency(incomeReport.overdueIncome)}</div>
            <div className="card-days">ממוצע איחור: {incomeReport.averagePaymentDelay.toFixed(0)} ימים</div>
          </div>
        </div>
      </div>

      <div className="charts-grid">
        {/* Payment Status Pie Chart */}
        <div className="chart-container">
          <h3>סטטוס תשלומים</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={paymentStatusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${reportService.formatCurrency(value)}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {paymentStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index]} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => reportService.formatCurrency(value)} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Monthly Income Trend */}
        <div className="chart-container">
          <h3>מגמת הכנסות חודשית</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={incomeReport.monthlyIncomes}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis tickFormatter={(value) => `₪${(value / 1000).toFixed(0)}K`} />
              <Tooltip formatter={(value: number) => reportService.formatCurrency(value)} />
              <Legend />
              <Line type="monotone" dataKey="totalIncome" stroke="#3498db" name="סך הכנסות" strokeWidth={2} />
              <Line type="monotone" dataKey="receivedIncome" stroke="#2ecc71" name="התקבל" strokeWidth={2} />
              <Line type="monotone" dataKey="recurringIncome" stroke="#9b59b6" name="הכנסות חוזרות" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Top Projects by Revenue */}
        <div className="chart-container">
          <h3>פרויקטים מובילים</h3>
          <div className="top-items-list">
            {incomeReport.projectIncomes.slice(0, 5).map((project, index) => (
              <div key={project.projectId} className="top-item">
                <span className="item-rank">#{index + 1}</span>
                <div className="item-info">
                  <div className="item-name">{project.customerName}</div>
                  <div className="item-customer">{project.projectName}</div>
                </div>
                <div className="item-value">
                  <div className="item-amount">{reportService.formatCurrency(project.totalRevenue)}</div>
                  <div className="item-collection">{project.collectionRate.toFixed(0)}% נגבה</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Customers by Revenue */}
        <div className="chart-container">
          <h3>לקוחות מובילים</h3>
          <div className="top-items-list">
            {incomeReport.customerIncomes.slice(0, 5).map((customer, index) => (
              <div key={customer.customerId} className="top-item">
                <span className="item-rank">#{index + 1}</span>
                <div className="item-info">
                  <div className="item-name">{customer.customerName}</div>
                  <div className="item-projects">{customer.projectCount} פרויקטים</div>
                </div>
                <div className="item-value">
                  <div className="item-amount">{reportService.formatCurrency(customer.totalRevenue)}</div>
                  <div className={`item-reliability ${customer.paymentReliability.toLowerCase()}`}>
                    {customer.paymentReliability}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="report-footer">
        <span>דוח נוצר ב: {reportService.formatDate(incomeReport.generatedAt)}</span>
      </div>
    </div>
  );
};

export default IncomeAnalysis;