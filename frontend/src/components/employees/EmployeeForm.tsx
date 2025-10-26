import React, { useState, useEffect } from 'react';
import { useEmployeeContext } from '../../contexts/EmployeeContext';
import type { Employee, CreateEmployee, UpdateEmployee } from '../../services/employeeService';
import { EmployeeStatus, PaymentType } from '../../services/employeeService';
import { FaTimes, FaSave, FaUser, FaEnvelope, FaPhone, FaMapMarkerAlt, FaCalendar, FaToggleOn, FaShekelSign } from 'react-icons/fa';

interface EmployeeFormProps {
  employee: Employee | null;
  onClose: () => void;
  onSuccess: () => void;
}

const EmployeeForm: React.FC<EmployeeFormProps> = ({ employee, onClose, onSuccess }) => {
  const { createEmployee, updateEmployee, loading } = useEmployeeContext();
  
  const [formData, setFormData] = useState({
    employeeName: '',
    position: '',
    email: '',
    phone: '',
    address: '',
    startDate: '',
    status: EmployeeStatus.Active,
    // Salary fields (only for creation)
    paymentType: PaymentType.Global,
    amount: '',
    salaryComments: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const isEditing = employee !== null;

  useEffect(() => {
    if (employee) {
      setFormData({
        employeeName: employee.employeeName,
        position: employee.position || '',
        email: employee.email || '',
        phone: employee.phone || '',
        address: employee.address || '',
        startDate: employee.startDate.split('T')[0],
        status: employee.status,
        paymentType: PaymentType.Global,
        amount: '',
        salaryComments: ''
      });
    } else {
      // For new employees, default to today's date
      const today = new Date().toISOString().split('T')[0];
      setFormData(prev => ({
        ...prev,
        startDate: today
      }));
    }
  }, [employee]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.employeeName.trim()) {
      newErrors.employeeName = 'שם העובד הוא שדה חובה';
    }

    if (formData.email && !/^\S+@\S+\.\S+$/.test(formData.email)) {
      newErrors.email = 'כתובת האימייל אינה תקינה';
    }

    if (!formData.startDate) {
      newErrors.startDate = 'תאריך התחלה הוא שדה חובה';
    }

    const startDate = new Date(formData.startDate);
    if (startDate > new Date()) {
      newErrors.startDate = 'תאריך התחלה לא יכול להיות בעתיד';
    }

    // Validate salary (only for new employees)
    if (!isEditing) {
      if (!formData.amount || parseFloat(formData.amount) <= 0) {
        newErrors.amount = 'סכום המשכורת חייב להיות חיובי';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      if (isEditing) {
        const updateData: UpdateEmployee = {
          employeeName: formData.employeeName.trim(),
          position: formData.position.trim() || undefined,
          email: formData.email.trim() || undefined,
          phone: formData.phone.trim() || undefined,
          address: formData.address.trim() || undefined,
          startDate: formData.startDate,
          status: formData.status
        };
        await updateEmployee(employee.id, updateData);
      } else {
        const createData: CreateEmployee = {
          employeeName: formData.employeeName.trim(),
          position: formData.position.trim() || undefined,
          email: formData.email.trim() || undefined,
          phone: formData.phone.trim() || undefined,
          address: formData.address.trim() || undefined,
          startDate: formData.startDate,
          status: formData.status,
          paymentType: formData.paymentType,
          amount: parseFloat(formData.amount),
          salaryComments: formData.salaryComments.trim() || undefined
        };
        await createEmployee(createData);
      }
      onSuccess();
    } catch (error) {
      console.error('Failed to save employee:', error);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content employee-form-modal">
        <div className="modal-header">
          <h2>{isEditing ? 'עריכת עובד' : 'הוסף עובד חדש'}</h2>
          <button className="btn-close" onClick={onClose}>
            <FaTimes />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-section">
            <h3><FaUser /> מידע בסיסי</h3>
              
              <div className="form-group">
                <label htmlFor="employeeName">
                  <FaUser className="field-icon" />
                  שם העובד *
                </label>
                <input
                  type="text"
                  id="employeeName"
                  value={formData.employeeName}
                  onChange={e => handleInputChange('employeeName', e.target.value)}
                  className={errors.employeeName ? 'error' : ''}
                  placeholder="הכנס שם העובד"
                />
                {errors.employeeName && <span className="error-message">{errors.employeeName}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="position">
                  <FaUser className="field-icon" />
                  תפקיד
                </label>
                <input
                  type="text"
                  id="position"
                  value={formData.position}
                  onChange={e => handleInputChange('position', e.target.value)}
                  placeholder="הכנס תפקיד"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="email">
                    <FaEnvelope className="field-icon" />
                    אימייל
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={formData.email}
                    onChange={e => handleInputChange('email', e.target.value)}
                    className={errors.email ? 'error' : ''}
                    placeholder="employee@example.com"
                  />
                  {errors.email && <span className="error-message">{errors.email}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="phone">
                    <FaPhone className="field-icon" />
                    טלפון
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    value={formData.phone}
                    onChange={e => handleInputChange('phone', e.target.value)}
                    placeholder="050-123-4567"
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="address">
                  <FaMapMarkerAlt className="field-icon" />
                  כתובת
                </label>
                <input
                  type="text"
                  id="address"
                  value={formData.address}
                  onChange={e => handleInputChange('address', e.target.value)}
                  placeholder="כתובת מגורים"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="startDate">
                    <FaCalendar className="field-icon" />
                    תאריך התחלה *
                  </label>
                  <input
                    type="date"
                    id="startDate"
                    value={formData.startDate}
                    onChange={e => handleInputChange('startDate', e.target.value)}
                    className={errors.startDate ? 'error' : ''}
                  />
                  {errors.startDate && <span className="error-message">{errors.startDate}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="status">
                    <FaToggleOn className="field-icon" />
                    סטטוס
                  </label>
                  <select
                    id="status"
                    value={formData.status}
                    onChange={e => handleInputChange('status', parseInt(e.target.value) as EmployeeStatus)}
                  >
                    <option value={EmployeeStatus.Active}>פעיל</option>
                    <option value={EmployeeStatus.Inactive}>לא פעיל</option>
                  </select>
                </div>
              </div>
          </div>

          {/* Salary Section - Only for new employees */}
          {!isEditing && (
            <div className="form-section">
              <h3><FaShekelSign /> משכורת ראשונית</h3>
                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="paymentType">
                          <FaShekelSign className="field-icon" />
                          סוג תשלום
                        </label>
                        <select
                          id="paymentType"
                          value={formData.paymentType}
                          onChange={e => handleInputChange('paymentType', parseInt(e.target.value) as PaymentType)}
                        >
                          <option value={PaymentType.Global}>משכורת חודשית</option>
                          <option value={PaymentType.Hourly}>תשלום שעתי</option>
                        </select>
                      </div>

                      <div className="form-group">
                        <label htmlFor="amount">
                          <FaShekelSign className="field-icon" />
                          {formData.paymentType === PaymentType.Global ? 'משכורת חודשית (₪)' : 'תעריף שעתי (₪)'}
                        </label>
                        <input
                          type="number"
                          id="amount"
                          value={formData.amount}
                          onChange={e => handleInputChange('amount', e.target.value)}
                          className={errors.amount ? 'error' : ''}
                          placeholder="הכנס סכום"
                          min="0"
                          step="0.01"
                        />
                        {errors.amount && <span className="error-message">{errors.amount}</span>}
                      </div>
                    </div>

                    <div className="form-group">
                      <label htmlFor="salaryComments">הערות על המשכורת</label>
                      <textarea
                        id="salaryComments"
                        value={formData.salaryComments}
                        onChange={e => handleInputChange('salaryComments', e.target.value)}
                        placeholder="הערות נוספות על המשכורת (אופציונלי)"
                        rows={3}
                      />
                    </div>
            </div>
          )}

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>
              ביטול
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <FaSave />
              {loading ? 'שומר...' : isEditing ? 'עדכן עובד' : 'צור עובד'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EmployeeForm;