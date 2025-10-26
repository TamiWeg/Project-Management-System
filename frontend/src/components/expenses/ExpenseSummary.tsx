import React, { useState, useEffect } from 'react';
import { useExpenseContext } from '../../contexts/ExpenseContext';
import type { ExpenseSummary as ExpenseSummaryType } from '../../services/expenseService';
import { ExpenseType } from '../../services/expenseService';
import expenseService from '../../services/expenseService';
import { FaChartPie, FaChartBar } from 'react-icons/fa';
import './ExpenseSummary.css';

interface ExpenseSummaryProps {
  view: 'monthly' | 'annual';
  year: number;
  month: number;
}

const ExpenseSummary: React.FC<ExpenseSummaryProps> = ({ view, year, month }) => {
  const { getMonthlySummary, getAnnualSummary } = useExpenseContext();
  const [summary, setSummary] = useState<ExpenseSummaryType | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSummary();
  }, [view, year, month]);

  const loadSummary = async () => {
    setLoading(true);
    try {
      const data = view === 'monthly'
        ? await getMonthlySummary(year, month)
        : await getAnnualSummary(year);
      setSummary(data);
    } catch (error) {
      console.error('Error loading summary:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('he-IL', {
      style: 'currency',
      currency: 'ILS'
    }).format(amount);
  };

  const getExpenseTypeLabel = (type: string): string => {
    const typeNum = parseInt(type);
    return expenseService.getExpenseTypeLabel(typeNum as ExpenseType);
  };

  if (loading) {
    return <div className="summary-loading">טוען סיכום...</div>;
  }

  if (!summary) {
    return <div className="summary-error">לא ניתן לטעון את הסיכום</div>;
  }

  const expensesByTypeArray = Object.entries(summary.expensesByType || {})
    .map(([type, amount]) => ({ type, amount }))
    .sort((a, b) => b.amount - a.amount);

  return (
    <div className="expense-summary">
      <div className="summary-header">
        <h3>
          <FaChartBar />
          סיכום {view === 'monthly' ? 'חודשי' : 'שנתי'}
        </h3>
      </div>

      <div className="summary-totals">
        <div className="total-card">
          <span className="total-label">הוצאות ידניות</span>
          <span className="total-amount">{formatCurrency(summary.totalManualExpenses)}</span>
        </div>
        <div className="total-card">
          <span className="total-label">משכורות</span>
          <span className="total-amount">{formatCurrency(summary.totalSalaries)}</span>
        </div>
        <div className="total-card primary">
          <span className="total-label">סה"כ</span>
          <span className="total-amount">{formatCurrency(summary.totalExpenses)}</span>
        </div>
      </div>

      {expensesByTypeArray.length > 0 && (
        <div className="expenses-by-type">
          <h4>
            <FaChartPie />
            הוצאות לפי סוג
          </h4>
          <div className="type-list">
            {expensesByTypeArray.map(({ type, amount }) => (
              <div key={type} className="type-item">
                <div className="type-info">
                  <span className={`type-badge type-${type}`}>
                    {getExpenseTypeLabel(type)}
                  </span>
                  <span className="type-amount">{formatCurrency(amount)}</span>
                </div>
                <div className="type-bar">
                  <div
                    className="type-bar-fill"
                    style={{
                      width: `${(amount / summary.totalExpenses) * 100}%`
                    }}
                  />
                </div>
                <span className="type-percentage">
                  {((amount / summary.totalExpenses) * 100).toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {summary.topExpenses && summary.topExpenses.length > 0 && (
        <div className="top-expenses">
          <h4>הוצאות גבוהות</h4>
          <div className="top-expenses-list">
            {summary.topExpenses.slice(0, 5).map(expense => (
              <div key={expense.id} className="top-expense-item">
                <div className="expense-info">
                  <span className="expense-date">
                    {new Date(expense.expenseDate).toLocaleDateString('he-IL')}
                  </span>
                  <span className="expense-desc">{expense.description}</span>
                </div>
                <span className="expense-amount">{formatCurrency(expense.amount)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ExpenseSummary;