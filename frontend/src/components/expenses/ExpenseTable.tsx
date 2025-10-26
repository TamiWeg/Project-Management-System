import React from 'react';
import type { Expense } from '../../services/expenseService';
import expenseService from '../../services/expenseService';
import { FaEdit, FaTrash, FaFile } from 'react-icons/fa';
import './ExpenseTable.css';

interface ExpenseTableProps {
  expenses: Expense[];
  onEdit: (expense: Expense) => void;
  onDelete: (id: number) => void;
  loading: boolean;
}

const ExpenseTable: React.FC<ExpenseTableProps> = ({
  expenses,
  onEdit,
  onDelete,
  loading
}) => {

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('he-IL');
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('he-IL', {
      style: 'currency',
      currency: 'ILS'
    }).format(amount);
  };

  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);

  if (loading) {
    return (
      <div className="expense-table-container">
        <div className="loading-message">טוען הוצאות...</div>
      </div>
    );
  }

  if (expenses.length === 0) {
    return (
      <div className="expense-table-container">
        <div className="no-expenses">
          <p>אין הוצאות רשומות</p>
          <p>לחץ על "רשום הוצאה חדשה" כדי להתחיל</p>
        </div>
      </div>
    );
  }

  return (
    <div className="expense-table-container">
      {/* Desktop Table */}
      <div className="table-wrapper desktop-table">
        <table className="expense-table">
          <thead>
            <tr>
              <th>
                תאריך
              </th>
              <th>
                סוג הוצאה
              </th>
              <th>
                תיאור
              </th>
              <th>
                סכום
              </th>
              <th>הערות</th>
              <th>קבצים</th>
              <th>פעולות</th>
            </tr>
          </thead>
          <tbody>
            {expenses.map(expense => (
              <tr key={expense.id}>
                <td className="date-cell">{formatDate(expense.expenseDate)}</td>
                <td className="type-cell">
                  <span className={`expense-type-badge type-${expense.expenseType}`}>
                    {expenseService.getExpenseTypeLabel(expense.expenseType, expense.otherExpenseType)}
                  </span>
                </td>
                <td className="description-cell">{expense.description}</td>
                <td className="amount-cell">{formatCurrency(expense.amount)}</td>
                <td className="comments-cell">
                  {expense.comments ? (
                    <span className="comments-text" title={expense.comments}>
                      {expense.comments.length > 50
                        ? `${expense.comments.substring(0, 50)}...`
                        : expense.comments}
                    </span>
                  ) : '-'}
                </td>
                <td className="attachments-cell">
                  {expense.attachments && expense.attachments.length > 0 ? (
                    <span className="attachments-count">
                      <FaFile /> {expense.attachments.length}
                    </span>
                  ) : '-'}
                </td>
                <td className="actions-cell">
                  <button
                    className="btn-icon edit-btn"
                    onClick={() => onEdit(expense)}
                    title="ערוך"
                  >
                    <FaEdit />
                  </button>
                  <button
                    className="btn-icon delete-btn"
                    onClick={() => onDelete(expense.id)}
                    title="מחק"
                  >
                    <FaTrash />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="total-row">
              <td colSpan={6} className="total-label">
                <strong>סה"כ הוצאות</strong>
              </td>
              <td className="total-amount">
                <strong>{formatCurrency(totalExpenses)}</strong>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="mobile-cards">
        {expenses.map(expense => (
          <div key={expense.id} className="expense-card">
            <div className="card-header">
              <span className="card-date">{formatDate(expense.expenseDate)}</span>
              <span className={`expense-type-badge type-${expense.expenseType}`}>
                {expenseService.getExpenseTypeLabel(expense.expenseType, expense.otherExpenseType)}
              </span>
            </div>

            <div className="card-body">
              <div className="card-description">{expense.description}</div>
              <div className="card-amount">{formatCurrency(expense.amount)}</div>

              {expense.comments && (
                <div className="card-comments">
                  <span className="label">הערות:</span> {expense.comments}
                </div>
              )}

              {expense.attachments && expense.attachments.length > 0 && (
                <div className="card-attachments">
                  <FaFile /> {expense.attachments.length} קבצים מצורפים
                </div>
              )}
            </div>

            <div className="card-actions">
              <button
                className="btn-icon edit-btn"
                onClick={() => onEdit(expense)}
                title="ערוך"
              >
                <FaEdit /> ערוך
              </button>
              <button
                className="btn-icon delete-btn"
                onClick={() => onDelete(expense.id)}
                title="מחק"
              >
                <FaTrash /> מחק
              </button>
            </div>
          </div>
        ))}
        <div className="mobile-total">
          <span className="total-label">סה"כ הוצאות:</span>
          <span className="total-amount">{formatCurrency(totalExpenses)}</span>
        </div>
      </div>
    </div>
  );
};

export default ExpenseTable;