import React, { useState, useEffect } from 'react';
import { useBillingTypeDefinitionContext } from '../../contexts/BillingTypeDefinitionContext';
import type {
  BillingTypeDefinition,
  CreateBillingTypeDefinitionDto,
  UpdateBillingTypeDefinitionDto
} from '../../services/billingTypeDefinitionService';
import { FaSave, FaTimes, FaFileInvoiceDollar, FaInfoCircle, FaCog } from 'react-icons/fa';
import './BillingTypeDefinitionForm.css';

interface BillingTypeDefinitionFormProps {
  billingType?: BillingTypeDefinition | null;
  onSuccess: () => void;
  onCancel: () => void;
}

const BillingTypeDefinitionForm: React.FC<BillingTypeDefinitionFormProps> = ({
  billingType,
  onSuccess,
  onCancel
}) => {
  const { createBillingType, updateBillingType } = useBillingTypeDefinitionContext();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    defaultPrice: 0,
    defaultMonthlyCost: 0,
    isActive: true
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (billingType) {
      setFormData({
        name: billingType.name,
        description: billingType.description,
        defaultPrice: billingType.defaultPrice,
        defaultMonthlyCost: billingType.defaultMonthlyCost,
        isActive: billingType.isActive
      });
    }
  }, [billingType]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'שם סוג החיוב הינו שדה חובה';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'תיאור החיוב הינו שדה חובה';
    }

    if (formData.defaultPrice < 0) {
      newErrors.defaultPrice = 'מחיר ברירת מחדל לא יכול להיות שלילי';
    }

    if (formData.defaultMonthlyCost < 0) {
      newErrors.defaultMonthlyCost = 'עלות חודשית לא יכולה להיות שלילית';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    let parsedValue: any = value;

    if (type === 'number') {
      parsedValue = parseFloat(value) || 0;
    } else if (type === 'checkbox') {
      parsedValue = (e.target as HTMLInputElement).checked;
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
      if (billingType) {
        // Update existing billing type
        const updateDto: UpdateBillingTypeDefinitionDto = formData;
        await updateBillingType(billingType.id, updateDto);
      } else {
        // Create new billing type
        const createDto: CreateBillingTypeDefinitionDto = formData;
        await createBillingType(createDto);
      }
      onSuccess();
    } catch (error: any) {
      console.error('Error saving billing type:', error);
      if (error.response?.data?.message) {
        setErrors({ submit: error.response.data.message });
      } else {
        setErrors({ submit: 'שגיאה בשמירת סוג החיוב' });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>{billingType ? 'עריכת סוג חיוב' : 'סוג חיוב חדש'}</h2>
          <button className="btn-close" onClick={onCancel}>
            <FaTimes />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-section">
            <h3><FaFileInvoiceDollar /> פרטי החיוב</h3>

            <div className="form-group">
          <label htmlFor="name">שם סוג החיוב *</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            className={errors.name ? 'error' : ''}
            placeholder="לדוגמה: שרת, דואר אלקטרוני, שירות AI"
          />
          {errors.name && <span className="error-message">{errors.name}</span>}
        </div>

            <div className="form-group">
              <label htmlFor="description">תיאור *</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                className={errors.description ? 'error' : ''}
                placeholder="תיאור מפורט של סוג החיוב"
                rows={4}
              />
              {errors.description && <span className="error-message">{errors.description}</span>}
            </div>
          </div>

          <div className="form-section">
            <h3><FaInfoCircle /> מחירים וסכומים</h3>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="defaultPrice">מחיר ברירת מחדל (₪)</label>
                <input
                  type="number"
                  id="defaultPrice"
                  name="defaultPrice"
                  value={formData.defaultPrice}
                  onChange={handleInputChange}
                  className={errors.defaultPrice ? 'error' : ''}
                  min="0"
                  step="0.01"
                />
                {errors.defaultPrice && <span className="error-message">{errors.defaultPrice}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="defaultMonthlyCost">עלות חודשית ברירת מחדל (₪)</label>
                <input
                  type="number"
                  id="defaultMonthlyCost"
                  name="defaultMonthlyCost"
                  value={formData.defaultMonthlyCost}
                  onChange={handleInputChange}
                  className={errors.defaultMonthlyCost ? 'error' : ''}
                  min="0"
                  step="0.01"
                />
                {errors.defaultMonthlyCost && <span className="error-message">{errors.defaultMonthlyCost}</span>}
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3><FaCog /> סטטוס</h3>

            <div className="form-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleInputChange}
                />
                <span>פעיל</span>
              </label>
            </div>
          </div>

          {errors.submit && (
            <div className="error-message submit-error">{errors.submit}</div>
          )}

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={loading}>
              ביטול
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <FaSave />
              {loading ? 'שומר...' : (billingType ? 'עדכן' : 'צור')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BillingTypeDefinitionForm;