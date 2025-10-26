import React, { useEffect } from 'react';
import { useReportContext } from '../../../contexts/ReportContext';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import reportService from '../../../services/reportService';
import {
  FaChartLine, FaArrowUp, FaArrowDown, FaMoneyBillWave,
  FaWallet, FaPiggyBank, FaBalanceScale
} from 'react-icons/fa';
import './FinancialOverview.css';

const FinancialOverview: React.FC = () => {
  const { financialOverview, loadFinancialOverview, filter, loading } = useReportContext();

  useEffect(() => {
    loadFinancialOverview(filter.startDate, filter.endDate);
  }, [filter, loadFinancialOverview]);

  if (loading || !financialOverview) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>טוען סקירה פיננסית...</p>
      </div>
    );
  }

  const COLORS = ['#3498db', '#2ecc71', '#f39c12', '#e74c3c', '#9b59b6'];

  const expenseBreakdown = [
    { name: 'משכורות', value: financialOverview.employeeExpenses, color: COLORS[0] },
    { name: 'תפעול', value: financialOverview.operationalExpenses, color: COLORS[1] },
    { name: 'פרויקטים', value: financialOverview.projectExpenses, color: COLORS[2] },
    { name: 'אחר', value: financialOverview.totalExpenses -
      (financialOverview.employeeExpenses + financialOverview.operationalExpenses + financialOverview.projectExpenses),
      color: COLORS[3] }
  ].filter(item => item.value > 0);

  const revenueVsExpenses = [
    { name: 'הכנסות', amount: financialOverview.totalRevenue },
    { name: 'הוצאות', amount: financialOverview.totalExpenses }
  ];

  const formatValue = (value: number) => reportService.formatCurrency(value);
  const formatPercent = (value: number) => reportService.formatPercent(value);

  return (
    <div className="financial-overview">
      <div className="report-title">
        <h2>סקירה פיננסית כללית</h2>
        <span className="report-date">
          {reportService.formatDate(financialOverview.dateRange.startDate)} -
          {reportService.formatDate(financialOverview.dateRange.endDate)}
        </span>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card revenue">
          <div className="kpi-icon">
            <FaMoneyBillWave />
          </div>
          <div className="kpi-content">
            <div className="kpi-label">סך הכנסות</div>
            <div className="kpi-value">{formatValue(financialOverview.totalRevenue)}</div>
            <div className="kpi-details">
              <span className="received">{formatValue(financialOverview.receivedRevenue)} התקבל</span>
              <span className="pending">{formatValue(financialOverview.pendingRevenue)} ממתין</span>
            </div>
          </div>
        </div>

        <div className="kpi-card expenses">
          <div className="kpi-icon">
            <FaWallet />
          </div>
          <div className="kpi-content">
            <div className="kpi-label">סך הוצאות</div>
            <div className="kpi-value">{formatValue(financialOverview.totalExpenses)}</div>
            {financialOverview.monthComparison && (
              <div className={`kpi-change ${financialOverview.monthComparison.expensesChangePercent >= 0 ? 'up' : 'down'}`}>
                {financialOverview.monthComparison.expensesChangePercent >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                {Math.abs(financialOverview.monthComparison.expensesChangePercent).toFixed(1)}%
              </div>
            )}
          </div>
        </div>

        <div className="kpi-card profit">
          <div className="kpi-icon">
            <FaPiggyBank />
          </div>
          <div className="kpi-content">
            <div className="kpi-label">רווח נקי</div>
            <div className="kpi-value">{formatValue(financialOverview.netProfit)}</div>
            <div className="kpi-margin">שיעור רווח: {financialOverview.profitMargin.toFixed(1)}%</div>
          </div>
        </div>

        <div className="kpi-card balance">
          <div className="kpi-icon">
            <FaBalanceScale />
          </div>
          <div className="kpi-content">
            <div className="kpi-label">יתרה נוכחית</div>
            <div className="kpi-value">{formatValue(financialOverview.currentBalance)}</div>
            <div className="kpi-projected">צפוי: {formatValue(financialOverview.projectedBalance)}</div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="charts-grid">
        {/* Monthly Trends Chart */}
        <div className="chart-container">
          <h3>מגמות חודשיות</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={financialOverview.monthlyTrends}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis tickFormatter={(value) => `₪${(value / 1000).toFixed(0)}K`} />
              <Tooltip formatter={(value: number) => formatValue(value)} />
              <Legend />
              <Line type="monotone" dataKey="revenue" stroke="#2ecc71" name="הכנסות" strokeWidth={2} />
              <Line type="monotone" dataKey="expenses" stroke="#e74c3c" name="הוצאות" strokeWidth={2} />
              <Line type="monotone" dataKey="profit" stroke="#3498db" name="רווח" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Revenue vs Expenses Bar Chart */}
        <div className="chart-container">
          <h3>הכנסות מול הוצאות</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={revenueVsExpenses}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis tickFormatter={(value) => `₪${(value / 1000).toFixed(0)}K`} />
              <Tooltip formatter={(value: number) => formatValue(value)} />
              <Bar dataKey="amount" fill="#3498db">
                {revenueVsExpenses.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={index === 0 ? '#2ecc71' : '#e74c3c'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Expense Breakdown Pie Chart */}
        <div className="chart-container">
          <h3>פילוח הוצאות</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={expenseBreakdown}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {expenseBreakdown.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => formatValue(value)} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Month Comparison */}
        {financialOverview.monthComparison && (
          <div className="chart-container comparison-table">
            <h3>השוואה חודשית</h3>
            <table>
              <thead>
                <tr>
                  <th>מדד</th>
                  <th>חודש נוכחי</th>
                  <th>חודש קודם</th>
                  <th>שינוי</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>הכנסות</td>
                  <td>{formatValue(financialOverview.monthComparison.currentMonthRevenue)}</td>
                  <td>{formatValue(financialOverview.monthComparison.previousMonthRevenue)}</td>
                  <td className={financialOverview.monthComparison.revenueChangePercent >= 0 ? 'positive' : 'negative'}>
                    {formatPercent(financialOverview.monthComparison.revenueChangePercent)}
                  </td>
                </tr>
                <tr>
                  <td>הוצאות</td>
                  <td>{formatValue(financialOverview.monthComparison.currentMonthExpenses)}</td>
                  <td>{formatValue(financialOverview.monthComparison.previousMonthExpenses)}</td>
                  <td className={financialOverview.monthComparison.expensesChangePercent <= 0 ? 'positive' : 'negative'}>
                    {formatPercent(financialOverview.monthComparison.expensesChangePercent)}
                  </td>
                </tr>
                <tr>
                  <td>רווח</td>
                  <td>{formatValue(financialOverview.monthComparison.currentMonthProfit)}</td>
                  <td>{formatValue(financialOverview.monthComparison.previousMonthProfit)}</td>
                  <td className={financialOverview.monthComparison.profitChangePercent >= 0 ? 'positive' : 'negative'}>
                    {formatPercent(financialOverview.monthComparison.profitChangePercent)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="report-footer">
        <span>דוח נוצר ב: {reportService.formatDate(financialOverview.generatedAt)}</span>
      </div>
    </div>
  );
};

export default FinancialOverview;