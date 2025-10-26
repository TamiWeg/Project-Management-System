import React, { useState } from 'react';
import { FaTimes, FaCalendarAlt, FaComment } from 'react-icons/fa';
import './PaymentReceiptModal.css';

interface PaymentReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (receiptDate: string, comments: string) => void;
  paymentNumber: number;
  amount: number;
}

const PaymentReceiptModal: React.FC<PaymentReceiptModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  paymentNumber,
  amount
}) => {
  const [receiptDate, setReceiptDate] = useState(new Date().toISOString().split('T')[0]);
  const [comments, setComments] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (receiptDate) {
      onConfirm(receiptDate, comments);
      // Reset form
      setComments('');
      setReceiptDate(new Date().toISOString().split('T')[0]);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('he-IL', {
      style: 'currency',
      currency: 'ILS'
    }).format(value);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="payment-receipt-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>אישור קבלת תשלום</h3>
          <button className="close-btn" onClick={onClose}>
            <FaTimes />
          </button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="payment-info">
              <p className="payment-details">
                תשלום מספר: <strong>#{paymentNumber}</strong>
              </p>
              <p className="payment-details">
                סכום: <strong>{formatCurrency(amount)}</strong>
              </p>
            </div>

            <div className="form-group">
              <label htmlFor="receiptDate">
                <FaCalendarAlt className="field-icon" />
                תאריך קבלה
              </label>
              <input
                type="date"
                id="receiptDate"
                value={receiptDate}
                onChange={(e) => setReceiptDate(e.target.value)}
                required
                className="form-control"
              />
            </div>

            <div className="form-group">
              <label htmlFor="comments">
                <FaComment className="field-icon" />
                הערות (אופציונלי)
              </label>
              <textarea
                id="comments"
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder="הוסף הערות לתשלום..."
                rows={3}
                className="form-control"
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              ביטול
            </button>
            <button type="submit" className="btn btn-primary">
              אשר קבלת תשלום
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PaymentReceiptModal;