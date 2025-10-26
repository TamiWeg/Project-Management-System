import React from 'react';
import type { Customer } from '../../services/customerService';
import { CustomerStatus } from '../../services/customerService';
import { FaFolder, FaGithub, FaServer, FaUser, FaEdit, FaTrashAlt } from 'react-icons/fa';
import './CustomerTable.css';

interface CustomerTableProps {
  customers: Customer[];
  onEdit: (customer: Customer) => void;
  onDelete: (id: number) => void;
  onSelect: (customer: Customer) => void;
  selectedCustomer?: Customer | null;
  sidebarOpen?: boolean;
}

const CustomerTable: React.FC<CustomerTableProps> = ({ 
  customers, 
  onEdit, 
  onDelete, 
  onSelect,
  selectedCustomer,
  sidebarOpen 
}) => {
  const getStatusClass = (status: CustomerStatus) => {
    switch (status) {
      case CustomerStatus.Active:
        return 'status-active';
      case CustomerStatus.Inactive:
        return 'status-inactive';
      default:
        return '';
    }
  };

  const getStatusLabel = (status: CustomerStatus) => {
    switch (status) {
      case CustomerStatus.Active:
        return 'פעיל';
      case CustomerStatus.Inactive:
        return 'לא פעיל';
      default:
        return 'לא ידוע';
    }
  };

  const renderMobileCard = (customer: Customer) => (
    <div key={customer.id} className="mobile-table-card">
      <div className="mobile-card-header">
        <div>
          <h3 className="mobile-card-title">{customer.customerName}</h3>
          <span className={`status-badge ${getStatusClass(customer.status)}`}>
            {getStatusLabel(customer.status)}
          </span>
        </div>
        <div className="mobile-card-actions">
          <button
            className="action-btn edit-btn"
            onClick={() => onEdit(customer)}
            title="ערוך לקוח"
          >
            <FaEdit />
          </button>
          <button
            className="action-btn delete-btn"
            onClick={() => onDelete(customer.id)}
            title="מחק לקוח"
          >
            <FaTrashAlt />
          </button>
        </div>
      </div>
      <div className="mobile-card-body">
        <div className="mobile-field">
          <span className="mobile-field-label">טלפון</span>
          <span className="mobile-field-value">{customer.phone || '-'}</span>
        </div>
        <div className="mobile-field">
          <span className="mobile-field-label">אימייל</span>
          <span className="mobile-field-value">{customer.email || '-'}</span>
        </div>
        {customer.contacts && customer.contacts.length > 0 && (
          <div className="mobile-field" style={{ gridColumn: '1 / -1' }}>
            <span className="mobile-field-label">אנשי קשר</span>
            <div className="mobile-field-value">
              {customer.contacts.slice(0, 2).map((contact, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '2px' }}>
                  <FaUser style={{ fontSize: '0.7rem', color: '#666' }} />
                  <span>{contact.name}</span>
                  {contact.role && (
                    <span style={{ color: '#666', fontSize: '0.75rem' }}>
                      ({contact.role})
                    </span>
                  )}
                </div>
              ))}
              {customer.contacts.length > 2 && (
                <span style={{ fontSize: '0.75rem', color: '#666', fontStyle: 'italic' }}>
                  +{customer.contacts.length - 2} נוספים
                </span>
              )}
            </div>
          </div>
        )}
        {customer.notes && (
          <div className="mobile-field" style={{ gridColumn: '1 / -1' }}>
            <span className="mobile-field-label">הערות</span>
            <span className="mobile-field-value">{customer.notes}</span>
          </div>
        )}
        <div className="mobile-field" style={{ gridColumn: '1 / -1' }}>
          <span className="mobile-field-label">קישורים</span>
          <div className="mobile-field-value" style={{ display: 'flex', gap: '12px' }}>
            {customer.driveLink && (
              <a 
                href={customer.driveLink} 
                target="_blank" 
                rel="noopener noreferrer"
                className="link-icon"
                title="פתח Drive"
              >
                <FaFolder /> Drive
              </a>
            )}
            {customer.githubLink && (
              <a 
                href={customer.githubLink} 
                target="_blank" 
                rel="noopener noreferrer"
                className="link-icon"
                title="פתח GitHub"
              >
                <FaGithub /> GitHub
              </a>
            )}
            {customer.serverUrl && (
              <a 
                href={customer.serverUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="link-icon"
                title="פתח אתר"
              >
                <FaServer /> אתר
              </a>
            )}
            {!customer.driveLink && !customer.githubLink && !customer.serverUrl && '-'}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className={`customer-table-container ${sidebarOpen ? 'sidebar-open' : ''}`}>
      {/* Desktop Table */}
      <div className={`table-wrapper desktop-table ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <table className={`customer-table ${sidebarOpen ? 'sidebar-open' : ''}`}>
          <thead>
            <tr>
              <th>שם לקוח</th>
              <th>טלפון</th>
              <th>אימייל</th>
              <th>אנשי קשר</th>
              <th>הערות</th>
              <th>Drive</th>
              <th>GitHub</th>
              <th>אתר</th>
              <th>סטטוס</th>
              <th>פעולות</th>
            </tr>
          </thead>
          <tbody>
            {customers.map(customer => (
              <tr 
                key={customer.id}
                className={`customer-row ${selectedCustomer?.id === customer.id ? 'selected' : ''}`}
                onClick={() => onSelect(customer)}
              >
                <td className="customer-name">
                  <strong>{customer.customerName}</strong>
                </td>
                <td>{customer.phone || '-'}</td>
                <td>{customer.email || '-'}</td>
                <td className="contacts-cell">
                  {customer.contacts && customer.contacts.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      {customer.contacts.slice(0, 2).map((contact, idx) => (
                        <div key={idx} style={{ 
                          fontSize: '0.65rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '2px'
                        }}>
                          <FaUser style={{ fontSize: '0.6rem', color: '#666' }} />
                          <span>{contact.name}</span>
                          {contact.role && (
                            <span style={{ color: '#666', fontSize: '0.6rem' }}>
                              ({contact.role})
                            </span>
                          )}
                        </div>
                      ))}
                      {customer.contacts.length > 2 && (
                        <span style={{ fontSize: '0.6rem', color: '#666', fontStyle: 'italic' }}>
                          +{customer.contacts.length - 2} נוספים
                        </span>
                      )}
                    </div>
                  ) : (
                    <span style={{ color: '#999', fontSize: '0.7rem' }}>-</span>
                  )}
                </td>
                <td className="notes-cell">
                  {customer.notes ? (
                    <span title={customer.notes}>
                      {customer.notes.substring(0, 50)}{customer.notes.length > 50 ? '...' : ''}
                    </span>
                  ) : '-'}
                </td>
                <td className="link-cell">
                  {customer.driveLink && (
                    <a 
                      href={customer.driveLink} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="link-icon"
                      title="פתח Drive"
                    >
                      <FaFolder />
                    </a>
                  )}
                </td>
                <td className="link-cell">
                  {customer.githubLink && (
                    <a 
                      href={customer.githubLink} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="link-icon"
                      title="פתח GitHub"
                    >
                      <FaGithub />
                    </a>
                  )}
                </td>
                <td className="link-cell">
                  {customer.serverUrl && (
                    <a 
                      href={customer.serverUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="link-icon"
                      title="פתח אתר"
                    >
                      <FaServer />
                    </a>
                  )}
                </td>
                <td>
                  <span className={`status-badge ${getStatusClass(customer.status)}`}>
                    {getStatusLabel(customer.status)}
                  </span>
                </td>
                <td className="actions-cell">
                  <button
                    className="action-btn edit-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(customer);
                    }}
                    title="ערוך לקוח"
                  >
                    <FaEdit />
                  </button>
                  <button
                    className="action-btn delete-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(customer.id);
                    }}
                    title="מחק לקוח"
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
        {customers.map(renderMobileCard)}
      </div>
    </div>
  );
};

export default CustomerTable;