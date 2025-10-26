import React, { useState, useEffect } from 'react';
import { useEmployeeContext } from '../../contexts/EmployeeContext';
import type { Employee, SalaryRecord, CreateSalaryRecord } from '../../services/employeeService';
import { PaymentType } from '../../services/employeeService';
import { FaTimes, FaPlus, FaShekelSign, FaCalendar, FaCheck, FaSpinner } from 'react-icons/fa';
import './SalaryHistoryModal.css';

interface SalaryHistoryModalProps {
  employee: Employee;
  isOpen: boolean;
  onClose: () => void;
}

const SalaryHistoryModal: React.FC<SalaryHistoryModalProps> = ({ employee, isOpen, onClose }) => {
  const { getSalaryHistory, createSalaryRecord } = useEmployeeContext();
  
  const [salaryHistory, setSalaryHistory] = useState<SalaryRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    paymentType: PaymentType.Global,
    amount: '',
    startDate: '',
    comments: ''
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen && employee) {
      loadSalaryHistory();
      // Set default start date to today
      const today = new Date().toISOString().split('T')[0];
      setFormData(prev => ({ ...prev, startDate: today }));
    }
  }, [isOpen, employee]);

  const loadSalaryHistory = async () => {
    setLoading(true);
    try {
      const history = await getSalaryHistory(employee.id);
      setSalaryHistory(history);
    } catch (error) {
      console.error('Failed to load salary history:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('he-IL', {
      style: 'currency',
      currency: 'ILS',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('he-IL');
  };

  const getPaymentTypeText = (paymentType: PaymentType) => {
    return paymentType === PaymentType.Global ? 'משכורת חודשית' : 'תשלום שעתי';
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      newErrors.amount = 'סכום המשכורת חייב להיות חיובי';
    }

    if (!formData.startDate) {
      newErrors.startDate = 'תאריך התחלה הוא שדה חובה';
    }

    const startDate = new Date(formData.startDate);
    if (startDate < new Date(employee.startDate)) {
      newErrors.startDate = 'תאריך התחלה לא יכול להיות לפני תאריך תחילת עבודת העובד';
    }

    // Check for duplicate start date
    if (salaryHistory.some(record => 
      new Date(record.startDate).toDateString() === startDate.toDateString()
    )) {
      newErrors.startDate = 'כבר קיים רשומת משכורת עם תאריך התחלה זה';
    }

    setFormErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddSalary = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      const newSalaryRecord: CreateSalaryRecord = {
        employeeId: employee.id,
        paymentType: formData.paymentType,
        amount: parseFloat(formData.amount),
        startDate: formData.startDate,
        comments: formData.comments.trim() || undefined
      };

      await createSalaryRecord(newSalaryRecord);
      await loadSalaryHistory(); // Reload the history
      
      // Reset form
      setFormData({
        paymentType: PaymentType.Global,
        amount: '',
        startDate: new Date().toISOString().split('T')[0],
        comments: ''
      });
      setShowAddForm(false);
    } catch (error) {
      console.error('Failed to create salary record:', error);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content salary-history-modal">
        <div className="modal-header">
          <h2>היסטוריית משכורות - {employee.employeeName}</h2>
          <button className="btn-close" onClick={onClose}>
            <FaTimes />
          </button>
        </div>

        <div className="modal-body">
          <div className="salary-history-content">
            {loading ? (
              <div className="loading-state">
                <FaSpinner className="spinner" />
                <span>טוען היסטוריית משכורות...</span>
              </div>
            ) : (
              <>
                {salaryHistory.length === 0 ? (
                  <div className="empty-state">
                    <p>לא נמצאה היסטוריית משכורות לעובד זה</p>
                  </div>
                ) : (
                  <div className="salary-records">
                    {salaryHistory.map((record) => (
                      <div key={record.id} className={`salary-record salary-record-frame ${record.isActive ? 'active' : 'inactive'}`}>
                        <div className="record-header">
                          <div className="payment-info">
                            <span className="payment-type">{getPaymentTypeText(record.paymentType)}</span>
                            <span className="amount">{formatCurrency(record.amount)}</span>
                            <span className="hourly-rate">
                              (₪{record.hourlyRate.toFixed(2)}/שעה)
                            </span>
                          </div>
                          <div className="status-indicator">
                            {record.isActive && (
                              <span className="active-badge">
                                <FaCheck />
                                פעיל
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="record-dates">
                          <span className="start-date">
                            <FaCalendar />
                            התחלה: {formatDate(record.startDate)}
                          </span>
                          {record.endDate && (
                            <span className="end-date">
                              סיום: {formatDate(record.endDate)}
                            </span>
                          )}
                        </div>

                        {record.comments && (
                          <div className="record-comments">
                            <strong>הערות:</strong> {record.comments}
                          </div>
                        )}

                        <div className="record-meta">
                          <span>נוצר: {formatDate(record.createdAt)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>

          {!showAddForm && (
            <div className="add-salary-section">
              <button 
                className="btn btn-primary"
                onClick={() => setShowAddForm(true)}
              >
                <FaPlus />
                הוסף רשומת משכורת חדשה
              </button>
            </div>
          )}

          {showAddForm && (
            <div className="add-salary-form">
              <h3>הוספת רשומת משכורת חדשה</h3>
              <form onSubmit={handleAddSalary}>
                <div className="form-row">
                  <div className="form-group">
                    <label>סוג תשלום</label>
                    <select
                      value={formData.paymentType}
                      onChange={e => handleInputChange('paymentType', parseInt(e.target.value) as PaymentType)}
                    >
                      <option value={PaymentType.Global}>משכורת חודשית</option>
                      <option value={PaymentType.Hourly}>תשלום שעתי</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>
                      {formData.paymentType === PaymentType.Global ? 'משכורת חודשית (₪)' : 'תעריף שעתי (₪)'}
                    </label>
                    <input
                      type="number"
                      value={formData.amount}
                      onChange={e => handleInputChange('amount', e.target.value)}
                      className={formErrors.amount ? 'error' : ''}
                      placeholder="הכנס סכום"
                      min="0"
                      step="0.01"
                    />
                    {formErrors.amount && <span className="error-message">{formErrors.amount}</span>}
                  </div>

                  <div className="form-group">
                    <label>תאריך התחלה</label>
                    <input
                      type="date"
                      value={formData.startDate}
                      onChange={e => handleInputChange('startDate', e.target.value)}
                      className={formErrors.startDate ? 'error' : ''}
                    />
                    {formErrors.startDate && <span className="error-message">{formErrors.startDate}</span>}
                  </div>
                </div>

                <div className="form-group">
                  <label>הערות</label>
                  <textarea
                    value={formData.comments}
                    onChange={e => handleInputChange('comments', e.target.value)}
                    placeholder="הערות נוספות (אופציונלי)"
                    rows={3}
                  />
                </div>

                <div className="form-actions">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowAddForm(false)}>
                    ביטול
                  </button>
                  <button type="submit" className="btn btn-primary">
                    הוסף רשומת משכורת
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SalaryHistoryModal;