import React, { useState } from 'react';
import type { Project } from '../../services/projectService';
import { FaSave, FaTimes, FaPlus, FaTrash } from 'react-icons/fa';
import paymentStorageService from '../../services/paymentStorageService';
import { PaymentStatus } from './PaymentTable';
import type { Payment } from './PaymentTable';
import './PaymentSettingsForm.css';

export enum ProjectPaymentType {
  OneTime = 1,
  AdvanceAndBalance = 2,
  MultiplePay = 3
}

interface PaymentScheduleItem {
  paymentNumber: number;
  scheduledDate: string;
  amount: number;
}

interface PaymentSettingsFormProps {
  project: Project;
  onComplete: () => void;
  onCancel: () => void;
}

const PaymentSettingsForm: React.FC<PaymentSettingsFormProps> = ({
  project,
  onComplete,
  onCancel
}) => {
  const [paymentType, setPaymentType] = useState<ProjectPaymentType>(ProjectPaymentType.OneTime);
  const [advanceAmount, setAdvanceAmount] = useState<number>(0);
  const [balanceAmount, setBalanceAmount] = useState<number>(0);
  const [numberOfPayments, setNumberOfPayments] = useState<number>(2);
  const [paymentSchedule, setPaymentSchedule] = useState<PaymentScheduleItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const projectAmount = project.closingAmount || project.quoteAmount || 0;

  const handlePaymentTypeChange = (type: ProjectPaymentType) => {
    setPaymentType(type);
    setError(null);
    
    // Reset values when changing type
    setAdvanceAmount(0);
    setBalanceAmount(0);
    setNumberOfPayments(2);
    setPaymentSchedule([]);

    // Auto-generate schedule based on type
    if (type === ProjectPaymentType.AdvanceAndBalance) {
      const advance = Math.round(projectAmount * 0.5);
      const balance = projectAmount - advance;
      setAdvanceAmount(advance);
      setBalanceAmount(balance);
      
      // Create 2 payments schedule
      const today = new Date();
      const nextMonth = new Date(today);
      nextMonth.setMonth(today.getMonth() + 1);
      
      setPaymentSchedule([
        {
          paymentNumber: 1,
          scheduledDate: today.toISOString().split('T')[0],
          amount: advance
        },
        {
          paymentNumber: 2,
          scheduledDate: nextMonth.toISOString().split('T')[0],
          amount: balance
        }
      ]);
    } else if (type === ProjectPaymentType.MultiplePay) {
      generateEqualPayments(numberOfPayments);
    } else if (type === ProjectPaymentType.OneTime) {
      setPaymentSchedule([{
        paymentNumber: 1,
        scheduledDate: new Date().toISOString().split('T')[0],
        amount: projectAmount
      }]);
    }
  };

  const generateEqualPayments = (numPayments: number) => {
    const amountPerPayment = Math.round(projectAmount / numPayments);
    const lastPaymentAmount = projectAmount - (amountPerPayment * (numPayments - 1));
    
    const today = new Date();
    const schedule: PaymentScheduleItem[] = [];
    
    for (let i = 0; i < numPayments; i++) {
      const paymentDate = new Date(today);
      paymentDate.setMonth(today.getMonth() + i);
      
      schedule.push({
        paymentNumber: i + 1,
        scheduledDate: paymentDate.toISOString().split('T')[0],
        amount: i === numPayments - 1 ? lastPaymentAmount : amountPerPayment
      });
    }
    
    setPaymentSchedule(schedule);
  };

  const handleNumberOfPaymentsChange = (num: number) => {
    setNumberOfPayments(num);
    if (paymentType === ProjectPaymentType.MultiplePay) {
      generateEqualPayments(num);
    }
  };

  const handleScheduleItemChange = (index: number, field: keyof PaymentScheduleItem, value: any) => {
    const newSchedule = [...paymentSchedule];
    newSchedule[index] = { ...newSchedule[index], [field]: value };
    setPaymentSchedule(newSchedule);
  };

  const addPaymentItem = () => {
    const newItem: PaymentScheduleItem = {
      paymentNumber: paymentSchedule.length + 1,
      scheduledDate: new Date().toISOString().split('T')[0],
      amount: 0
    };
    setPaymentSchedule([...paymentSchedule, newItem]);
  };

  const removePaymentItem = (index: number) => {
    const newSchedule = paymentSchedule.filter((_, i) => i !== index);
    // Renumber payments
    newSchedule.forEach((item, i) => {
      item.paymentNumber = i + 1;
    });
    setPaymentSchedule(newSchedule);
  };

  const validateForm = (): boolean => {
    if (paymentSchedule.length === 0) {
      setError('חייב להגדיר לפחות תשלום אחד');
      return false;
    }

    const totalScheduledAmount = paymentSchedule.reduce((sum, item) => sum + item.amount, 0);
    if (Math.abs(totalScheduledAmount - projectAmount) > 0.01) {
      setError(`סכום התשלומים (${totalScheduledAmount}₪) חייב להיות שווה לסכום הפרויקט (${projectAmount}₪)`);
      return false;
    }

    for (const item of paymentSchedule) {
      if (item.amount <= 0) {
        setError('כל התשלומים חייבים להיות בסכום גדול מ-0');
        return false;
      }
      if (!item.scheduledDate) {
        setError('כל התשלומים חייבים להכיל תאריך');
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Convert payment schedule to Payment format for storage
      const today = new Date();
      const paymentsToSave: Payment[] = paymentSchedule.map((item, index) => {
        const scheduledDate = new Date(item.scheduledDate);
        const isOverdue = scheduledDate < today;
        
        return {
          id: index + 1,
          projectId: project.id,
          paymentNumber: item.paymentNumber,
          scheduledDate: item.scheduledDate,
          amount: item.amount,
          status: isOverdue ? PaymentStatus.Overdue : PaymentStatus.Pending,
          statusDisplay: isOverdue ? 'באיחור' : 'ממתין',
          isOverdue: isOverdue,
          comments: paymentType === ProjectPaymentType.OneTime ? 'תשלום חד פעמי' :
                   paymentType === ProjectPaymentType.AdvanceAndBalance && index === 0 ? 'מקדמה' :
                   paymentType === ProjectPaymentType.AdvanceAndBalance && index === 1 ? 'יתרה' :
                   index === 0 ? 'תשלום ראשון' :
                   index === paymentSchedule.length - 1 ? 'תשלום אחרון' :
                   `תשלום ${index + 1}`
        };
      });

      // Save to localStorage
      paymentStorageService.savePayments(project.id, paymentsToSave);
      
      onComplete();
    } catch (err) {
      setError('שגיאה בשמירת הגדרות התשלום');
    } finally {
      setLoading(false);
    }
  };

  const totalScheduledAmount = paymentSchedule.reduce((sum, item) => sum + item.amount, 0);
  const amountDifference = totalScheduledAmount - projectAmount;

  return (
    <div className="payment-settings-form">
      <div className="form-header">
        <h3>הגדרת תשלומים עבור {project.projectName}</h3>
        <p>סכום פרויקט: {projectAmount.toLocaleString()}₪</p>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <div className="form-section">
        <label className="section-title">סוג תשלום:</label>
        <div className="payment-type-options">
          <label className="radio-option">
            <input
              type="radio"
              value={ProjectPaymentType.OneTime}
              checked={paymentType === ProjectPaymentType.OneTime}
              onChange={() => handlePaymentTypeChange(ProjectPaymentType.OneTime)}
            />
            <span>תשלום חד פעמי</span>
          </label>
          
          <label className="radio-option">
            <input
              type="radio"
              value={ProjectPaymentType.AdvanceAndBalance}
              checked={paymentType === ProjectPaymentType.AdvanceAndBalance}
              onChange={() => handlePaymentTypeChange(ProjectPaymentType.AdvanceAndBalance)}
            />
            <span>מקדמה + יתרה</span>
          </label>
          
          <label className="radio-option">
            <input
              type="radio"
              value={ProjectPaymentType.MultiplePay}
              checked={paymentType === ProjectPaymentType.MultiplePay}
              onChange={() => handlePaymentTypeChange(ProjectPaymentType.MultiplePay)}
            />
            <span>פריסה למספר תשלומים</span>
          </label>
        </div>
      </div>

      {paymentType === ProjectPaymentType.MultiplePay && (
        <div className="form-section">
          <label>מספר תשלומים:</label>
          <input
            type="number"
            min="2"
            max="12"
            value={numberOfPayments}
            onChange={(e) => handleNumberOfPaymentsChange(parseInt(e.target.value) || 2)}
            className="form-input"
          />
        </div>
      )}

      <div className="form-section">
        <div className="section-header">
          <label className="section-title">לוח תשלומים:</label>
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={addPaymentItem}
          >
            <FaPlus /> הוסף תשלום
          </button>
        </div>

        <div className="payment-schedule">
          {paymentSchedule.map((item, index) => (
            <div key={index} className="payment-item">
              <div className="payment-number">
                תשלום #{item.paymentNumber}
              </div>
              
              <div className="payment-fields">
                <div className="field-group">
                  <label>תאריך:</label>
                  <input
                    type="date"
                    value={item.scheduledDate}
                    onChange={(e) => handleScheduleItemChange(index, 'scheduledDate', e.target.value)}
                    className="form-input"
                  />
                </div>
                
                <div className="field-group">
                  <label>סכום (₪):</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.amount}
                    onChange={(e) => handleScheduleItemChange(index, 'amount', parseFloat(e.target.value) || 0)}
                    className="form-input"
                  />
                </div>
              </div>
              
              {paymentSchedule.length > 1 && (
                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  onClick={() => removePaymentItem(index)}
                >
                  <FaTrash />
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="payment-summary">
          <div className="summary-row">
            <span>סכום פרויקט:</span>
            <span>{projectAmount.toLocaleString()}₪</span>
          </div>
          <div className="summary-row">
            <span>סך תשלומים:</span>
            <span className={Math.abs(amountDifference) > 0.01 ? 'error' : 'success'}>
              {totalScheduledAmount.toLocaleString()}₪
            </span>
          </div>
          {Math.abs(amountDifference) > 0.01 && (
            <div className="summary-row error">
              <span>הפרש:</span>
              <span>{amountDifference > 0 ? '+' : ''}{amountDifference.toLocaleString()}₪</span>
              <div style={{fontSize: '0.85rem', marginTop: '0.5rem', color: 'var(--danger)'}}>
                ⚠️ יש להתאים את סכום התשלומים לסכום הפרויקט כדי להמשיך
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="form-actions">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onCancel}
          disabled={loading}
        >
          <FaTimes /> ביטול
        </button>
        
        <button
          type="button"
          className="btn btn-primary"
          onClick={handleSubmit}
          disabled={loading || Math.abs(amountDifference) > 0.01}
          title={Math.abs(amountDifference) > 0.01 ? `סכום התשלומים חייב להיות שווה לסכום הפרויקט (הפרש: ${amountDifference.toLocaleString()}₪)` : ''}
        >
          <FaSave /> {loading ? 'שומר...' : 'שמור הגדרות'}
        </button>
      </div>
    </div>
  );
};

export default PaymentSettingsForm;