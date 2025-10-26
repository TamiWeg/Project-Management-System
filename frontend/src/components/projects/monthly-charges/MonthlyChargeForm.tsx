import React, { useState, useEffect } from 'react';
import monthlyChargeService from '../../../services/monthlyChargeService';
import billingTypeDefinitionService from '../../../services/billingTypeDefinitionService';
import type {
  MonthlyCharge,
  CreateMonthlyChargeDto,
  UpdateMonthlyChargeDto
} from '../../../services/monthlyChargeService';
import type { BillingTypeDefinition } from '../../../services/billingTypeDefinitionService';
import { BillingType, MonthlyChargeStatus } from '../../../services/monthlyChargeService';
import { FaSave, FaTimes } from 'react-icons/fa';
import './MonthlyCharges.css';

interface MonthlyChargeFormProps {
  projectId: number;
  charge?: MonthlyCharge | null;
  onSubmit: () => void;
  onCancel: () => void;
}

const MonthlyChargeForm: React.FC<MonthlyChargeFormProps> = ({
  projectId,
  charge,
  onSubmit,
  onCancel
}) => {
  const [formData, setFormData] = useState({
    billingType: BillingType.Server,
    customBillingType: '',
    billingDescription: '',
    monthlyPricePerCustomer: 0,
    monthlyCostToYou: 0,
    billingStartDate: new Date().toISOString().split('T')[0],
    billingEndDate: '',
    status: MonthlyChargeStatus.Active,
    comments: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [billingTypeDefinitions, setBillingTypeDefinitions] = useState<BillingTypeDefinition[]>([]);
  const [selectedBillingTypeDef, setSelectedBillingTypeDef] = useState<string>('');

  // Fetch billing type definitions on component mount
  useEffect(() => {
    const fetchBillingTypes = async () => {
      try {
        const types = await billingTypeDefinitionService.getActive();
        setBillingTypeDefinitions(types);
      } catch (error) {
        console.error('Error fetching billing types:', error);
      }
    };
    fetchBillingTypes();
  }, []);

  useEffect(() => {
    if (charge) {
      setFormData({
        billingType: charge.billingType,
        customBillingType: charge.customBillingType || '',
        billingDescription: charge.billingDescription,
        monthlyPricePerCustomer: charge.monthlyPricePerCustomer,
        monthlyCostToYou: charge.monthlyCostToYou,
        billingStartDate: charge.billingStartDate.split('T')[0],
        billingEndDate: charge.billingEndDate ? charge.billingEndDate.split('T')[0] : '',
        status: charge.status,
        comments: charge.comments || ''
      });
    }
  }, [charge]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!selectedBillingTypeDef && !charge) {
      newErrors.billingTypeDefinition = 'יש לבחור סוג חיוב';
    }

    if (formData.monthlyPricePerCustomer <= 0) {
      newErrors.monthlyPricePerCustomer = 'מחיר ללקוח חייב להיות גדול מ-0';
    }

    if (formData.monthlyCostToYou < 0) {
      newErrors.monthlyCostToYou = 'עלות לא יכולה להיות שלילית';
    }

    if (!formData.billingStartDate) {
      newErrors.billingStartDate = 'תאריך התחלה הינו שדה חובה';
    }

    if (formData.billingEndDate && formData.billingEndDate < formData.billingStartDate) {
      newErrors.billingEndDate = 'תאריך סיום חייב להיות אחרי תאריך התחלה';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleBillingTypeDefinitionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedId = e.target.value;
    setSelectedBillingTypeDef(selectedId);

    if (selectedId) {
      const selectedType = billingTypeDefinitions.find(t => t.id.toString() === selectedId);
      if (selectedType) {
        setFormData(prev => ({
          ...prev,
          billingType: BillingType.Other,
          customBillingType: selectedType.name,
          billingDescription: selectedType.description,
          monthlyPricePerCustomer: selectedType.defaultPrice,
          monthlyCostToYou: selectedType.defaultMonthlyCost
        }));
      }
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    let parsedValue: any = value;

    if (type === 'number') {
      parsedValue = parseFloat(value) || 0;
    } else if (name === 'billingType' || name === 'status') {
      parsedValue = parseInt(value);
    }

    setFormData(prev => ({
      ...prev,
      [name]: parsedValue
    }));

    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      if (charge) {
        // Update existing charge
        const updateDto: UpdateMonthlyChargeDto = {
          ...formData,
          billingEndDate: formData.billingEndDate || undefined
        };
        await monthlyChargeService.update(charge.id, updateDto);
      } else {
        // Create new charge
        const createDto: CreateMonthlyChargeDto = {
          projectId,
          ...formData,
          billingEndDate: formData.billingEndDate || undefined
        };
        await monthlyChargeService.create(createDto);
      }
      onSubmit();
    } catch (error) {
      console.error('Error saving charge:', error);
      setErrors({ submit: 'שגיאה בשמירת החיוב' });
    } finally {
      setLoading(false);
    }
  };

  const calculateProfit = () => {
    const profit = formData.monthlyPricePerCustomer - formData.monthlyCostToYou;
    const percentage = formData.monthlyCostToYou > 0 
      ? (profit / formData.monthlyCostToYou) * 100 
      : 100;
    return { profit, percentage };
  };

  const { profit, percentage } = calculateProfit();

  return (
    <div className="charge-form-container">
      <h3>{charge ? 'עריכת חיוב חודשי' : 'הוספת חיוב חודשי'}</h3>
      
      <form onSubmit={handleSubmit} className="charge-form">
        {billingTypeDefinitions.length > 0 && !charge && (
          <div className="form-group">
            <label htmlFor="billingTypeDefinition">בחר סוג חיוב *</label>
            <select
              id="billingTypeDefinition"
              value={selectedBillingTypeDef}
              onChange={handleBillingTypeDefinitionChange}
            >
              <option value="">-- בחר סוג חיוב --</option>
              {billingTypeDefinitions.map(type => (
                <option key={type.id} value={type.id.toString()}>
                  {type.name} - {billingTypeDefinitionService.formatCurrency(type.defaultPrice)}
                </option>
              ))}
            </select>
            {errors.billingTypeDefinition && <span className="error-message">{errors.billingTypeDefinition}</span>}
          </div>
        )}

        {selectedBillingTypeDef && (
          <div className="selected-billing-info">
            <div className="info-row">
              <label>סוג חיוב:</label>
              <span>{formData.customBillingType}</span>
            </div>
            <div className="info-row">
              <label>תיאור:</label>
              <span>{formData.billingDescription}</span>
            </div>
          </div>
        )}

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="monthlyPricePerCustomer">מחיר חודשי ללקוח (₪) *</label>
            <input
              type="number"
              id="monthlyPricePerCustomer"
              name="monthlyPricePerCustomer"
              value={formData.monthlyPricePerCustomer}
              onChange={handleInputChange}
              className={errors.monthlyPricePerCustomer ? 'error' : ''}
              min="0"
              step="0.01"
            />
            {errors.monthlyPricePerCustomer && <span className="error-message">{errors.monthlyPricePerCustomer}</span>}
          </div>


          <div className="form-group profit-display">
            <label>רווח חודשי נטו</label>
            <div className={`profit-value ${profit >= 0 ? 'positive' : 'negative'}`}>
              {monthlyChargeService.formatCurrency(profit)}
              <span className="profit-percentage">({percentage.toFixed(1)}%)</span>
            </div>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="billingStartDate">תאריך התחלה *</label>
            <input
              type="date"
              id="billingStartDate"
              name="billingStartDate"
              value={formData.billingStartDate}
              onChange={handleInputChange}
              className={errors.billingStartDate ? 'error' : ''}
            />
            {errors.billingStartDate && <span className="error-message">{errors.billingStartDate}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="billingEndDate">תאריך סיום (אופציונלי)</label>
            <input
              type="date"
              id="billingEndDate"
              name="billingEndDate"
              value={formData.billingEndDate}
              onChange={handleInputChange}
              className={errors.billingEndDate ? 'error' : ''}
            />
            {errors.billingEndDate && <span className="error-message">{errors.billingEndDate}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="status">סטטוס *</label>
            <select
              id="status"
              name="status"
              value={formData.status}
              onChange={handleInputChange}
            >
              {monthlyChargeService.getStatusOptions().map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="comments">הערות</label>
          <textarea
            id="comments"
            name="comments"
            value={formData.comments}
            onChange={handleInputChange}
            rows={3}
            placeholder="הערות נוספות (אופציונלי)"
          />
        </div>

        {errors.submit && (
          <div className="error-message submit-error">{errors.submit}</div>
        )}

        <div className="form-actions">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            <FaSave />
            {loading ? 'שומר...' : (charge ? 'עדכן חיוב' : 'הוסף חיוב')}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={loading}
          >
            <FaTimes />
            ביטול
          </button>
        </div>
      </form>
    </div>
  );
};

export default MonthlyChargeForm;