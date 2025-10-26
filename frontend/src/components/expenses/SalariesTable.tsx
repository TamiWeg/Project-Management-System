import React, { useState, useEffect } from 'react';
import { useExpenseContext } from '../../contexts/ExpenseContext';
import type { AutomaticExpense } from '../../services/expenseService';
import { FaLock, FaUserTie } from 'react-icons/fa';
import './SalariesTable.css';

interface SalariesTableProps {
  year: number;
  month: number;
  searchTerm?: string;
}

const SalariesTable: React.FC<SalariesTableProps> = ({ year, month, searchTerm }) => {
  const { getAutomaticExpenses } = useExpenseContext();
  const [expenses, setExpenses] = useState<AutomaticExpense[]>([]);
  const [filteredExpenses, setFilteredExpenses] = useState<AutomaticExpense[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAutomaticExpenses();
  }, [year, month]);

  useEffect(() => {
    // Filter expenses based on search term
    if (searchTerm && searchTerm.trim() !== '') {
      const filtered = expenses.filter(exp =>
        exp.employeeName.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredExpenses(filtered);
    } else {
      setFilteredExpenses(expenses);
    }
  }, [searchTerm, expenses]);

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

  const displayExpenses = filteredExpenses.length > 0 || searchTerm ? filteredExpenses : expenses;
  const totalSalaries = displayExpenses.reduce((sum, exp) => sum + exp.amount, 0);

  if (loading) {
    return (
      <div className="salaries-table-container">
        <div className="loading-message">טוען משכורות...</div>
      </div>
    );
  }

  if (displayExpenses.length === 0) {
    return (
      <div className="salaries-table-container">
        <div className="no-salaries">
          <p>{searchTerm ? 'לא נמצאו עובדים התואמים לחיפוש' : 'אין נתוני משכורות לחודש זה'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="salaries-table-container">
      <div className="table-header">
        <h2>
          <FaLock className="lock-icon" />
          משכורות עובדים (קריאה בלבד)
        </h2>
        <div className="month-info">
          {new Date(year, month - 1).toLocaleDateString('he-IL', {
            month: 'long',
            year: 'numeric'
          })}
        </div>
      </div>

      {/* Desktop Table */}
      <div className="table-wrapper desktop-table">
        <table className="salaries-table">
          <thead>
            <tr>
              <th>
                <FaUserTie className="header-icon" />
                שם עובד
              </th>
              <th>
                סוג תשלום
              </th>
              <th>
                סכום
              </th>
            </tr>
          </thead>
          <tbody>
            {displayExpenses.map(expense => (
              <tr key={expense.employeeId} className="salary-row">
                <td className="employee-name">
                  <strong>{expense.employeeName}</strong>
                </td>
                <td className="payment-type">
                  <span className={`payment-badge ${expense.paymentType === 'Global' ? 'global' : 'hourly'}`}>
                    {expense.paymentType === 'Global' ? 'משכורת גלובלית' : 'שעתי'}
                  </span>
                </td>
                <td className="amount-cell">
                  {formatCurrency(expense.amount)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="total-row">
              <td colSpan={2} className="total-label">
                <strong>סה"כ משכורות</strong>
              </td>
              <td className="total-amount">
                <strong>{formatCurrency(totalSalaries)}</strong>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="mobile-cards">
        {expenses.map(expense => (
          <div key={expense.employeeId} className="salary-card">
            <div className="card-header">
              <span className="employee-name">
                <FaUserTie /> {expense.employeeName}
              </span>
              <span className={`payment-badge ${expense.paymentType === 'Global' ? 'global' : 'hourly'}`}>
                {expense.paymentType === 'Global' ? 'גלובלי' : 'שעתי'}
              </span>
            </div>
            <div className="card-amount">
              {formatCurrency(expense.amount)}
            </div>
          </div>
        ))}
        <div className="mobile-total">
          <span className="total-label">סה"כ משכורות:</span>
          <span className="total-amount">{formatCurrency(totalSalaries)}</span>
        </div>
      </div>

      <div className="table-note">
        <FaLock className="note-icon" />
        <span>המשכורות מחושבות אוטומטית מנתוני העובדים ואינן ניתנות לעריכה במסך זה</span>
      </div>
    </div>
  );
};

export default SalariesTable;