import React, { useMemo } from 'react';
import { FaMoneyBillWave, FaCheckCircle, FaClock, FaExclamationCircle, FaCalendarAlt, FaChartPie } from 'react-icons/fa';
import type { Project } from '../../services/projectService';
import type { Payment } from './PaymentTable';
import { PaymentStatus } from './PaymentTable';
import './PaymentSummary.css';

interface PaymentSummaryProps {
  project: Project;
  payments: Payment[];
}

const PaymentSummary: React.FC<PaymentSummaryProps> = ({ project, payments }) => {
  const summary = useMemo(() => {
    if (!payments || payments.length === 0) {
      return null;
    }

    const totalProjectAmount = project.closingAmount || project.quoteAmount || 0;
    const receivedPayments = payments.filter(p => p.status === PaymentStatus.Received);
    const pendingPayments = payments.filter(p => p.status === PaymentStatus.Pending);
    const overduePayments = payments.filter(p => p.isOverdue === true);
    const totalReceived = receivedPayments.reduce((sum, p) => sum + p.amount, 0);
    const balanceToReceive = totalProjectAmount - totalReceived;
    const percentageReceived = totalProjectAmount > 0 ? (totalReceived / totalProjectAmount) * 100 : 0;
    
    // Find next payment
    const today = new Date();
    const upcomingPayments = payments
      .filter(p => p.status !== PaymentStatus.Received)
      .sort((a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime());
    
    const nextPayment = upcomingPayments[0];
    
    return {
      projectId: project.id,
      projectName: project.projectName,
      totalProjectAmount,
      totalReceived,
      balanceToReceive,
      percentageReceived,
      totalPayments: payments.length,
      receivedPayments: receivedPayments.length,
      pendingPayments: pendingPayments.length,
      overduePayments: overduePayments.length,
      nextPaymentDate: nextPayment?.scheduledDate,
      nextPaymentAmount: nextPayment?.amount
    };
  }, [project, payments]);

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('he-IL', {
      style: 'currency',
      currency: 'ILS'
    }).format(amount);
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('he-IL');
  };

  if (!summary) {
    return <div className="no-payments">אין נתוני תשלומים זמינים</div>;
  }

  return (
    <div className="payment-summary-container">
      <div className="summary-header">
        <h3>סיכום תשלומים</h3>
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

      <div className="summary-cards">
        <div className="summary-card total">
          <div className="card-icon">
            <FaMoneyBillWave />
          </div>
          <div className="card-content">
            <span className="card-label">סכום כולל</span>
            <span className="card-value">{formatCurrency(summary.totalProjectAmount)}</span>
          </div>
        </div>

        <div className="summary-card received">
          <div className="card-icon">
            <FaCheckCircle />
          </div>
          <div className="card-content">
            <span className="card-label">התקבל</span>
            <span className="card-value">{formatCurrency(summary.totalReceived)}</span>
            <span className="card-sub">{summary.receivedPayments} תשלומים</span>
          </div>
        </div>

        <div className="summary-card balance">
          <div className="card-icon">
            <FaClock />
          </div>
          <div className="card-content">
            <span className="card-label">יתרה לקבלה</span>
            <span className="card-value">{formatCurrency(summary.balanceToReceive)}</span>
            <span className="card-sub">{summary.pendingPayments} תשלומים</span>
          </div>
        </div>


        {summary.nextPaymentDate && (
          <div className="summary-card next-payment">
            <div className="card-icon">
              <FaCalendarAlt />
            </div>
            <div className="card-content">
              <span className="card-label">התשלום הבא</span>
              <span className="card-value">{formatCurrency(summary.nextPaymentAmount || 0)}</span>
              <span className="card-sub">{formatDate(summary.nextPaymentDate)}</span>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};

export default PaymentSummary;