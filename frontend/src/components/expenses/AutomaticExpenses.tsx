import React, { useState, useEffect } from 'react';
import { useExpenseContext } from '../../contexts/ExpenseContext';
import type { AutomaticExpense } from '../../services/expenseService';
import { FaUserTie, FaLock } from 'react-icons/fa';
import './AutomaticExpenses.css';

interface AutomaticExpensesProps {
  year: number;
  month: number;
}

const AutomaticExpenses: React.FC<AutomaticExpensesProps> = ({ year, month }) => {
  const { getAutomaticExpenses } = useExpenseContext();
  const [expenses, setExpenses] = useState<AutomaticExpense[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    loadAutomaticExpenses();
  }, [year, month]);

  const loadAutomaticExpenses = async () => {
    setLoading(true);
    try {
      const data = await getAutomaticExpenses(year, month);
      setExpenses(data);
    } catch (error) {
      console.error('Error loading automatic expenses:', error);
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

  const totalSalaries = expenses.reduce((sum, exp) => sum + exp.amount, 0);

  if (loading) {
    return (
      <div className="automatic-expenses">
        <div className="loading">טוען משכורות...</div>
      </div>
    );
  }

  return (
    <div className="automatic-expenses">
      <div className="automatic-header">
        <h3>
          <FaLock />
          הוצאות אוטומטיות (קריאה בלבד)
        </h3>
        <button
          className="toggle-details-btn"
          onClick={() => setShowDetails(!showDetails)}
        >
          {showDetails ? 'הסתר פרטים' : 'הצג פרטים'}
        </button>
      </div>

      <div className="automatic-summary">
        <div className="summary-item">
          <span className="summary-label">סה"כ משכורות חודשיות:</span>
          <span className="summary-amount">{formatCurrency(totalSalaries)}</span>
        </div>
        <div className="summary-item">
          <span className="summary-label">מספר עובדים:</span>
          <span className="summary-count">{expenses.length}</span>
        </div>
      </div>

      {showDetails && expenses.length > 0 && (
        <div className="employees-list">
          <table className="employees-table">
            <thead>
              <tr>
                <th>עובד</th>
                <th>סוג תשלום</th>
                <th>סכום</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map(expense => (
                <tr key={expense.employeeId}>
                  <td>
                    <FaUserTie /> {expense.employeeName}
                  </td>
                  <td>
                    <span className="payment-type">
                      {expense.paymentType === 'Global' ? 'משכורת גלובלית' : 'שעתי'}
                    </span>
                  </td>
                  <td className="amount">{formatCurrency(expense.amount)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={2}><strong>סה"כ</strong></td>
                <td className="amount"><strong>{formatCurrency(totalSalaries)}</strong></td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}

      <div className="automatic-note">
        <p>* המשכורות מחושבות אוטומטית מנתוני העובדים ואינן ניתנות לעריכה במסך זה</p>
      </div>
    </div>
  );
};

export default AutomaticExpenses;