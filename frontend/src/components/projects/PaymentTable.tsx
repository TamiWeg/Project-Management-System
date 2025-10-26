import React, { useState, useEffect, useMemo } from 'react';
import { FaCheckCircle, FaClock, FaExclamationCircle, FaEdit, FaTrash, FaMoneyBillWave, FaCalendarAlt } from 'react-icons/fa';
import paymentStorageService from '../../services/paymentStorageService';
import PaymentReceiptModal from './PaymentReceiptModal';
import type { Project } from '../../services/projectService';
import './PaymentTable.css';

export interface Payment {
  id: number;
  projectId: number;
  paymentNumber: number;
  scheduledDate: string;
  amount: number;
  status: PaymentStatus;
  statusDisplay: string;
  actualReceiptDate?: string;
  comments?: string;
  isOverdue?: boolean;
}

export enum PaymentStatus {
  Pending = 1,
  Received = 2,
  Overdue = 3
}

interface PaymentTableProps {
  projectId: number;
  project?: Project;
  onPaymentsChange?: (payments: Payment[]) => void;
}

const PaymentTable: React.FC<PaymentTableProps> = ({ projectId, project, onPaymentsChange }) => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [markingReceived, setMarkingReceived] = useState<number | null>(null);
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);

  useEffect(() => {
    fetchPayments();
  }, [projectId]);

  const fetchPayments = async () => {
    setLoading(true);
    setError(null);
    try {
      // Load saved payments from localStorage
      const savedPayments = paymentStorageService.getPaymentsByProjectId(projectId);
      setPayments(savedPayments);
      
      // Notify parent component about payment data
      if (onPaymentsChange) {
        onPaymentsChange(savedPayments);
      }
    } catch (err) {
      setError('שגיאה בטעינת תשלומים');
    } finally {
      setLoading(false);
    }
  };


  const handleMarkAsReceived = (payment: Payment) => {
    setSelectedPayment(payment);
    setReceiptModalOpen(true);
  };

  const handleConfirmReceipt = async (receiptDate: string, comments: string) => {
    if (!selectedPayment) return;
    
    const paymentId = selectedPayment.id;
    setMarkingReceived(paymentId);
    setReceiptModalOpen(false);
    try {
      // TODO: Implement actual API call
      // await paymentService.markPaymentAsReceived(paymentId, receiptDate, comments);
      
      // Update local state
      const updatedPayments = payments.map(p => 
        p.id === paymentId 
          ? { ...p, status: PaymentStatus.Received, statusDisplay: 'התקבל', actualReceiptDate: receiptDate, comments, isOverdue: false }
          : p
      );
      setPayments(updatedPayments);
      
      // Save to localStorage
      paymentStorageService.savePayments(projectId, updatedPayments);
      
      // Notify parent component
      if (onPaymentsChange) {
        onPaymentsChange(updatedPayments);
      }
    } catch (err) {
      setError('שגיאה בעדכון סטטוס תשלום');
    } finally {
      setMarkingReceived(null);
    }
  };

  const getStatusIcon = (status: PaymentStatus, isOverdue?: boolean) => {
    if (status === PaymentStatus.Received) {
      return <FaCheckCircle className="status-icon received" />;
    } else if (status === PaymentStatus.Overdue || isOverdue) {
      return <FaExclamationCircle className="status-icon overdue" />;
    } else {
      return <FaClock className="status-icon pending" />;
    }
  };

  // Calculate summary data - must be before any conditional returns
  const summary = useMemo(() => {
    if (!project || payments.length === 0) {
      return null;
    }

    const totalProjectAmount = project.closingAmount || project.quoteAmount || 0;
    const receivedPayments = payments.filter(p => p.status === PaymentStatus.Received);
    const pendingPayments = payments.filter(p => p.status === PaymentStatus.Pending);
    const totalReceived = receivedPayments.reduce((sum, p) => sum + p.amount, 0);
    const balanceToReceive = totalProjectAmount - totalReceived;
    const percentageReceived = totalProjectAmount > 0 ? (totalReceived / totalProjectAmount) * 100 : 0;

    // Find next payment
    const upcomingPayments = payments
      .filter(p => p.status !== PaymentStatus.Received)
      .sort((a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime());

    const nextPayment = upcomingPayments[0];

    return {
      totalProjectAmount,
      totalReceived,
      balanceToReceive,
      percentageReceived,
      receivedPayments: receivedPayments.length,
      pendingPayments: pendingPayments.length,
      nextPaymentDate: nextPayment?.scheduledDate,
      nextPaymentAmount: nextPayment?.amount
    };
  }, [project, payments]);

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('he-IL');
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('he-IL', {
      style: 'currency',
      currency: 'ILS',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  if (loading) {
    return <div className="loading">טוען תשלומים...</div>;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  if (payments.length === 0) {
    return (
      <div className="no-payments">
        <p>לא הוגדרו תשלומים לפרויקט זה.</p>
        <p>השתמש בכפתור "הגדרת תשלומים" כדי להגדיר לוח תשלומים.</p>
      </div>
    );
  }

  return (
    <div className="payment-table-container">
      <h3>לוח תשלומים</h3>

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
            {payments.map(payment => (
              <tr key={payment.id} className={`payment-row ${payment.status === PaymentStatus.Received ? 'received' : ''} ${payment.isOverdue ? 'overdue' : ''}`}>
                <td className="table-payment-number">#{payment.paymentNumber}</td>
                <td className="payment-status">
                  <div className="status-badge">
                    <span>{payment.statusDisplay}</span>
                  </div>
                </td>
                <td>{formatDate(payment.scheduledDate)}</td>
                <td className="amount">{formatCurrency(payment.amount)}</td>
                <td>{payment.actualReceiptDate ? formatDate(payment.actualReceiptDate) : '-'}</td>
                <td className="comments">{payment.comments || '-'}</td>
                <td className="actions">
                  {payment.status !== PaymentStatus.Received && (
                    <button
                      className="btn btn-sm btn-success payment-action-btn"
                      onClick={() => handleMarkAsReceived(payment)}
                      disabled={markingReceived === payment.id}
                      title="סמן כהתקבל"
                    >
                      {markingReceived === payment.id ? 'מעדכן...' : 'התקבל'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile view */}
      <div className="payment-cards-mobile">
        {payments.map(payment => (
          <div key={payment.id} className={`payment-card ${payment.status === PaymentStatus.Received ? 'received' : ''} ${payment.isOverdue ? 'overdue' : ''}`}>
            <div className="card-header">
              <span className="table-payment-number">תשלום #{payment.paymentNumber}</span>
              <div className="status-badge">
                <span>{payment.statusDisplay}</span>
              </div>
            </div>
            
            <div className="card-body">
              <div className="card-row">
                <span className="label">תאריך מתוכנן:</span>
                <span className="value">{formatDate(payment.scheduledDate)}</span>
              </div>
              
              <div className="card-row">
                <span className="label">סכום:</span>
                <span className="value amount">{formatCurrency(payment.amount)}</span>
              </div>
              
              {payment.actualReceiptDate && (
                <div className="card-row">
                  <span className="label">תאריך קבלה:</span>
                  <span className="value">{formatDate(payment.actualReceiptDate)}</span>
                </div>
              )}
              
              {payment.comments && (
                <div className="card-row">
                  <span className="label">הערות:</span>
                  <span className="value">{payment.comments}</span>
                </div>
              )}
            </div>
            
            {payment.status !== PaymentStatus.Received && (
              <div className="card-actions">
                <button
                  className="btn btn-sm btn-success payment-action-btn"
                  onClick={() => handleMarkAsReceived(payment)}
                  disabled={markingReceived === payment.id}
                >
                  {markingReceived === payment.id ? 'מעדכן...' : 'סמן כהתקבל'}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {selectedPayment && (
        <PaymentReceiptModal
          isOpen={receiptModalOpen}
          onClose={() => {
            setReceiptModalOpen(false);
            setSelectedPayment(null);
          }}
          onConfirm={handleConfirmReceipt}
          paymentNumber={selectedPayment.paymentNumber}
          amount={selectedPayment.amount}
        />
      )}

      {/* Progress bar and summary cards */}
      {summary && project && (
        <>
          {/* Progress bar */}
          <div className="payment-progress-section">
            <div className="progress-bar-container">
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${summary.percentageReceived}%` }}
                />
              </div>
              <span className="progress-text">{summary.percentageReceived.toFixed(1)}% התקבל</span>
            </div>
          </div>

          {/* Summary cards */}
          <div className="payment-summary-cards">
            <div className="summary-card total">
              <div className="card-content">
                <div className="card-label">סכום כולל</div>
                <div className="card-value">
                  {formatCurrency(summary.totalProjectAmount)}
                </div>
              </div>
              <div className="card-icon">
                <FaMoneyBillWave />
              </div>
            </div>

            <div className="summary-card received">
              <div className="card-content">
                <div className="card-label">התקבל</div>
                <div className="card-value">
                  {formatCurrency(summary.totalReceived)}
                </div>
                <div className="card-detail">
                  {summary.receivedPayments} תשלומים
                </div>
              </div>
              <div className="card-icon">
                <FaCheckCircle />
              </div>
            </div>

            <div className="summary-card balance">
              <div className="card-content">
                <div className="card-label">יתרה לקבלה</div>
                <div className="card-value">
                  {formatCurrency(summary.balanceToReceive)}
                </div>
                <div className="card-detail">
                  {summary.pendingPayments} תשלומים
                </div>
              </div>
              <div className="card-icon">
                <FaClock />
              </div>
            </div>

            {summary.nextPaymentDate && (
              <div className="summary-card next-payment">
                <div className="card-content">
                  <div className="card-label">התשלום הבא</div>
                  <div className="card-value">
                    {formatCurrency(summary.nextPaymentAmount || 0)}
                  </div>
                  <div className="card-detail">
                    {formatDate(summary.nextPaymentDate)}
                  </div>
                </div>
                <div className="card-icon">
                  <FaCalendarAlt />
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default PaymentTable;