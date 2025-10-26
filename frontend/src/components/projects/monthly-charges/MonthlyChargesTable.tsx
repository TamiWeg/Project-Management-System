import React from 'react';
import { FaEdit, FaTrashAlt, FaStop, FaCheckCircle, FaExclamationCircle, FaClock } from 'react-icons/fa';
import monthlyChargeService from '../../../services/monthlyChargeService';
import type { MonthlyCharge } from '../../../services/monthlyChargeService';
import { MonthlyChargeStatus } from '../../../services/monthlyChargeService';
import '../PaymentTable.css';

interface MonthlyChargesTableProps {
  charges: MonthlyCharge[];
  onEdit: (charge: MonthlyCharge) => void;
  onDelete: (id: number) => void;
  onDeactivate: (id: number) => void;
}

const MonthlyChargesTable: React.FC<MonthlyChargesTableProps> = ({
  charges,
  onEdit,
  onDelete,
  onDeactivate
}) => {
  const formatCompactCurrency = (amount: number): string => {
    if (amount >= 1000) {
      return `₪${(amount / 1000).toFixed(1)}K`;
    }
    return `₪${amount.toFixed(0)}`;
  };

  const formatShortDate = (dateString: string): string => {
    const date = new Date(dateString);
    return `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}`;
  };

  const getStatusIcon = (charge: MonthlyCharge) => {
    if (charge.status === MonthlyChargeStatus.Inactive) {
      return <FaExclamationCircle className="status-icon inactive" title="לא פעיל" />;
    }
    if (charge.isFutureCharge) {
      return <FaClock className="status-icon future" title="עתידי" />;
    }
    if (charge.isCurrentlyActive) {
      return <FaCheckCircle className="status-icon active" title="פעיל" />;
    }
    return <FaExclamationCircle className="status-icon inactive" title="לא פעיל" />;
  };

  const getRowClassName = (charge: MonthlyCharge) => {
    if (charge.status === MonthlyChargeStatus.Inactive) return 'inactive-row';
    if (charge.isFutureCharge) return 'future-row';
    if (charge.isCurrentlyActive) return 'active-row';
    return '';
  };

  if (charges.length === 0) {
    return (
      <div className="no-payments">
        <p>לא הוגדרו חיובים חודשיים לפרויקט זה.</p>
        <p>השתמש בכפתור "הגדרת חיובים" כדי להגדיר לוח חיובים.</p>
      </div>
    );
  }

  return (
    <div className="payment-table-container">
      <h3>לוח חיובים</h3>

      <div className="table-wrapper">
        <table className="payment-table">
          <thead>
            <tr>
              <th>מס׳</th>
              <th>סטטוס</th>
              <th>תאריך מתוכנן</th>
              <th>סכום</th>
              <th>תאריך קבלה</th>
              <th>הערות</th>
              <th>פעולות</th>
            </tr>
          </thead>
          <tbody>
            {charges.map((charge, index) => (
              <tr key={charge.id} className={`payment-row ${getRowClassName(charge)}`}>
                <td className="table-payment-number">#{index + 1}</td>
                <td className="payment-status">
                  <div className="status-badge">
                    <span>{charge.statusDisplay}</span>
                  </div>
                </td>
                <td>{formatShortDate(charge.billingStartDate)}</td>
                <td className="amount">{formatCompactCurrency(charge.monthlyPricePerCustomer)}</td>
                <td>{charge.billingEndDate ? formatShortDate(charge.billingEndDate) : '-'}</td>
                <td className="comments">{charge.comments || '-'}</td>
                <td className="actions">
                  {charge.status === MonthlyChargeStatus.Active ? (
                    <button
                      className="btn btn-sm btn-success payment-action-btn"
                      onClick={() => onDeactivate(charge.id)}
                      title="הפסק"
                    >
                      הפסק
                    </button>
                  ) : (
                    <span>-</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MonthlyChargesTable;