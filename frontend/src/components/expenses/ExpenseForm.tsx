import React, { useState, useEffect, useRef } from 'react';
import { useProjectContext } from '../../contexts/ProjectContext';
import { ExpenseType } from '../../services/expenseService';
import expenseService from '../../services/expenseService';
import type { Expense, CreateExpense, UpdateExpense, ExpenseAttachment } from '../../services/expenseService';
import { FaTimes, FaUpload, FaTrash, FaFile } from 'react-icons/fa';
import './ExpenseForm.css';

interface ExpenseFormProps {
  expense: Expense | null;
  onSubmit: (data: CreateExpense | UpdateExpense) => Promise<void>;
  onCancel: () => void;
  onUploadAttachment: (expenseId: number, file: File) => Promise<ExpenseAttachment>;
  onDeleteAttachment: (attachmentId: number) => Promise<void>;
}

const ExpenseForm: React.FC<ExpenseFormProps> = ({
  expense,
  onSubmit,
  onCancel,
  onUploadAttachment,
  onDeleteAttachment
}) => {
  const { projects } = useProjectContext();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    expenseDate: expense?.expenseDate || new Date().toISOString().split('T')[0],
    expenseType: expense?.expenseType || ExpenseType.Other,
    otherExpenseType: expense?.otherExpenseType || '',
    description: expense?.description || '',
    amount: expense?.amount || 0,
    comments: expense?.comments || '',
    projectId: expense?.projectId || undefined
  });

  const [attachments, setAttachments] = useState<ExpenseAttachment[]>(expense?.attachments || []);
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const expenseTypes = [
    { value: ExpenseType.OfficeRent, label: 'משרדים/שכירות' },
    { value: ExpenseType.Utilities, label: 'חשמל/מים/גז' },
    { value: ExpenseType.InternetTelephone, label: 'אינטרנט/טלפון' },
    { value: ExpenseType.SoftwareLicenses, label: 'רישיונות תוכנה' },
    { value: ExpenseType.OfficeEquipment, label: 'ציוד משרדי' },
    { value: ExpenseType.CompanyServices, label: 'שירותי חברה (עו"ד, רו"ח)' },
    { value: ExpenseType.MarketingAdvertising, label: 'פרסום ושיווק' },
    { value: ExpenseType.CustomerHospitality, label: 'אירוח לקוחות' },
    { value: ExpenseType.Travel, label: 'נסיעות' },
    { value: ExpenseType.Insurance, label: 'ביטוח' },
    { value: ExpenseType.Other, label: 'אחר' }
  ];

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.expenseDate) {
      newErrors.expenseDate = 'תאריך הוצאה הינו שדה חובה';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'תיאור ההוצאה הינו שדה חובה';
    }

    if (formData.amount <= 0) {
      newErrors.amount = 'סכום ההוצאה חייב להיות גדול מ-0';
    }

    if (formData.expenseType === ExpenseType.Other && !formData.otherExpenseType.trim()) {
      newErrors.otherExpenseType = 'יש להזין סוג הוצאה כאשר נבחר "אחר"';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      await onSubmit(formData);

      // Upload new files if this is an edit and we have new files
      if (expense && newFiles.length > 0) {
        for (const file of newFiles) {
          await onUploadAttachment(expense.id, file);
        }
      }
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const validFiles = files.filter(file => {
      // Check file size (10MB limit)
      if (file.size > 10 * 1024 * 1024) {
        alert(`הקובץ ${file.name} גדול מ-10MB`);
        return false;
      }

      // Check file type
      const allowedTypes = [
        'application/pdf',
        'image/jpeg',
        'image/png',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      ];

      if (!allowedTypes.includes(file.type)) {
        alert(`סוג הקובץ ${file.name} אינו נתמך`);
        return false;
      }

      return true;
    });

    setNewFiles([...newFiles, ...validFiles]);
  };

  const handleRemoveNewFile = (index: number) => {
    setNewFiles(newFiles.filter((_, i) => i !== index));
  };

  const handleDeleteAttachment = async (attachmentId: number) => {
    if (window.confirm('האם אתה בטוח שברצונך למחוק קובץ זה?')) {
      try {
        await onDeleteAttachment(attachmentId);
        setAttachments(attachments.filter(a => a.id !== attachmentId));
      } catch (error) {
        console.error('Error deleting attachment:', error);
      }
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className="expense-form-overlay">
      <div className="expense-form">
        <div className="form-header">
          <h2>{expense ? 'עריכת הוצאה' : 'רישום הוצאה חדשה'}</h2>
          <button className="btn-close" onClick={onCancel}>
            <FaTimes />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>תאריך הוצאה *</label>
              <input
                type="date"
                value={formData.expenseDate}
                onChange={(e) => setFormData({ ...formData, expenseDate: e.target.value })}
                className={errors.expenseDate ? 'error' : ''}
              />
              {errors.expenseDate && <span className="error-text">{errors.expenseDate}</span>}
            </div>

            <div className="form-group">
              <label>סוג הוצאה *</label>
              <select
                value={formData.expenseType}
                onChange={(e) => setFormData({ ...formData, expenseType: Number(e.target.value) })}
              >
                {expenseTypes.map(type => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {formData.expenseType === ExpenseType.Other && (
            <div className="form-group">
              <label>הזן סוג הוצאה *</label>
              <input
                type="text"
                value={formData.otherExpenseType}
                onChange={(e) => setFormData({ ...formData, otherExpenseType: e.target.value })}
                placeholder="הזן סוג הוצאה"
                className={errors.otherExpenseType ? 'error' : ''}
              />
              {errors.otherExpenseType && <span className="error-text">{errors.otherExpenseType}</span>}
            </div>
          )}

          <div className="form-group">
            <label>תיאור הוצאה *</label>
            <input
              type="text"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="הזן תיאור מפורט של ההוצאה"
              className={errors.description ? 'error' : ''}
            />
            {errors.description && <span className="error-text">{errors.description}</span>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>סכום *</label>
              <input
                type="number"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
                min="0"
                step="0.01"
                className={errors.amount ? 'error' : ''}
              />
              {errors.amount && <span className="error-text">{errors.amount}</span>}
            </div>

            <div className="form-group">
              <label>פרויקט קשור</label>
              <select
                value={formData.projectId || ''}
                onChange={(e) => setFormData({ ...formData, projectId: e.target.value ? Number(e.target.value) : undefined })}
              >
                <option value="">ללא פרויקט</option>
                {projects.map(project => (
                  <option key={project.id} value={project.id}>
                    {project.projectName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>הערות</label>
            <textarea
              value={formData.comments}
              onChange={(e) => setFormData({ ...formData, comments: e.target.value })}
              rows={3}
              placeholder="הערות נוספות..."
            />
          </div>

          <div className="form-group">
            <label>קבצים מצורפים</label>
            <div className="file-upload-area">
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileSelect}
                multiple
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx"
                style={{ display: 'none' }}
              />
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => fileInputRef.current?.click()}
              >
                <FaUpload />
                העלה קבצים
              </button>
              <span className="file-info">PDF, JPG, PNG, DOC, DOCX, XLS, XLSX (עד 10MB)</span>
            </div>

            {/* Existing attachments */}
            {attachments.length > 0 && (
              <div className="attachments-list">
                <h4>קבצים קיימים:</h4>
                {attachments.map(attachment => (
                  <div key={attachment.id} className="attachment-item">
                    <FaFile />
                    <span className="file-name">{attachment.fileName}</span>
                    <span className="file-size">{formatFileSize(attachment.fileSize)}</span>
                    <button
                      type="button"
                      className="btn-icon delete-btn"
                      onClick={() => handleDeleteAttachment(attachment.id)}
                      title="מחק קובץ"
                    >
                      <FaTrash />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* New files to upload */}
            {newFiles.length > 0 && (
              <div className="new-files-list">
                <h4>קבצים חדשים להעלאה:</h4>
                {newFiles.map((file, index) => (
                  <div key={index} className="attachment-item new">
                    <FaFile />
                    <span className="file-name">{file.name}</span>
                    <span className="file-size">{formatFileSize(file.size)}</span>
                    <button
                      type="button"
                      className="btn-icon delete-btn"
                      onClick={() => handleRemoveNewFile(index)}
                      title="הסר קובץ"
                    >
                      <FaTimes />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={loading}>
              ביטול
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'שומר...' : (expense ? 'עדכן' : 'שמור')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ExpenseForm;