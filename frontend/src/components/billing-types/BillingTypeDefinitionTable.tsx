import React from 'react';
import type { BillingTypeDefinition } from '../../services/billingTypeDefinitionService';
import billingTypeDefinitionService from '../../services/billingTypeDefinitionService';
import { FaEdit, FaTrashAlt, FaCheck, FaTimes } from 'react-icons/fa';
import './BillingTypeDefinitionTable.css';

interface BillingTypeDefinitionTableProps {
  billingTypes: BillingTypeDefinition[];
  onEdit: (billingType: BillingTypeDefinition) => void;
  onDelete: (id: number) => void;
  onSelect?: (billingType: BillingTypeDefinition) => void;
  selectedBillingType?: BillingTypeDefinition | null;
  sidebarOpen?: boolean;
}

const BillingTypeDefinitionTable: React.FC<BillingTypeDefinitionTableProps> = ({
  billingTypes,
  onEdit,
  onDelete,
  onSelect,
  selectedBillingType,
  sidebarOpen
}) => {
  const renderMobileCard = (billingType: BillingTypeDefinition) => (
    <div key={billingType.id} className="mobile-table-card">
      <div className="mobile-card-header">
        <div>
          <h3 className="mobile-card-title">{billingType.name}</h3>
          <span className={`status-badge ${billingType.isActive ? 'active' : 'inactive'}`}>
            {billingType.isActive ? (
              <>
                <FaCheck className="status-icon" />
                פעיל
              </>
            ) : (
              <>
                <FaTimes className="status-icon" />
                לא פעיל
              </>
            )}
          </span>
        </div>
        <div className="mobile-card-actions">
          <button
            className="action-btn edit-btn"
            onClick={() => onEdit(billingType)}
            title="ערוך סוג חיוב"
          >
            <FaEdit />
          </button>
          <button
            className="action-btn delete-btn"
            onClick={() => onDelete(billingType.id)}
            title="מחק סוג חיוב"
          >
            <FaTrashAlt />
          </button>
        </div>
      </div>
      <div className="mobile-card-body">
        <div className="mobile-field">
          <span className="mobile-field-label">תיאור</span>
          <span className="mobile-field-value">{billingType.description}</span>
        </div>
        <div className="mobile-field">
          <span className="mobile-field-label">מחיר ברירת מחדל</span>
          <span className="mobile-field-value">
            {billingTypeDefinitionService.formatCurrency(billingType.defaultPrice)}
          </span>
        </div>
        <div className="mobile-field">
          <span className="mobile-field-label">עלות חודשית</span>
          <span className="mobile-field-value">
            {billingTypeDefinitionService.formatCurrency(billingType.defaultMonthlyCost)}
          </span>
        </div>
        <div className="mobile-field">
          <span className="mobile-field-label">תאריך יצירה</span>
          <span className="mobile-field-value">
            {new Date(billingType.createdAt).toLocaleDateString('he-IL')}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div className={`billing-type-table-container ${sidebarOpen ? 'sidebar-open' : ''}`}>
      {/* Desktop Table */}
      <div className={`table-wrapper desktop-table ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <table className={`billing-type-table ${sidebarOpen ? 'sidebar-open' : ''}`}>
          <thead>
            <tr>
              <th>שם סוג החיוב</th>
              <th>תיאור</th>
              <th>מחיר ברירת מחדל</th>
              <th>עלות חודשית</th>
              <th>סטטוס</th>
              <th>תאריך יצירה</th>
              <th>פעולות</th>
            </tr>
          </thead>
          <tbody>
            {billingTypes.map((billingType) => (
              <tr
                key={billingType.id}
                className={`billing-type-row ${selectedBillingType?.id === billingType.id ? 'selected' : ''}`}
                onClick={() => onSelect && onSelect(billingType)}
              >
                <td className="billing-type-name">
                  <strong>{billingType.name}</strong>
                </td>
                <td className="billing-type-description">
                  <span title={billingType.description}>
                    {billingType.description.substring(0, 50)}{billingType.description.length > 50 ? '...' : ''}
                  </span>
                </td>
                <td className="billing-type-price">
                  {billingTypeDefinitionService.formatCurrency(billingType.defaultPrice)}
                </td>
                <td className="billing-type-cost">
                  {billingTypeDefinitionService.formatCurrency(billingType.defaultMonthlyCost)}
                </td>
                <td>
                  <span className={`status-badge ${billingType.isActive ? 'status-active' : 'status-inactive'}`}>
                    {billingType.isActive ? 'פעיל' : 'לא פעיל'}
                  </span>
                </td>
                <td className="billing-type-date">
                  {new Date(billingType.createdAt).toLocaleDateString('he-IL')}
                </td>
                <td className="actions-cell">
                  <button
                    className="action-btn edit-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(billingType);
                    }}
                    title="ערוך סוג חיוב"
                  >
                    <FaEdit />
                  </button>
                  <button
                    className="action-btn delete-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(billingType.id);
                    }}
                    title="מחק סוג חיוב"
                  >
                    <FaTrashAlt />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="mobile-cards-container">
        {billingTypes.map(renderMobileCard)}
      </div>
    </div>
  );
};

export default BillingTypeDefinitionTable;