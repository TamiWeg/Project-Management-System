import React from 'react';
import type { Customer } from '../../services/customerService';
import { CustomerStatus } from '../../services/customerService';
import { FaFolder, FaGithub, FaServer } from 'react-icons/fa';
import { FiEdit2, FiTrash2 } from 'react-icons/fi';
import './CustomerCard.css';

interface CustomerCardProps {
  customer: Customer;
  onEdit: (customer: Customer) => void;
  onDelete: (id: number) => void;
  onSelect: () => void;
  isSelected: boolean;
}

const CustomerCard: React.FC<CustomerCardProps> = ({ 
  customer, 
  onEdit, 
  onDelete, 
  onSelect,
  isSelected 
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
        return 'Active';
      case CustomerStatus.Inactive:
        return 'Inactive';
      default:
        return 'Unknown';
    }
  };

  return (
    <div className={`customer-card ${isSelected ? 'selected' : ''}`} onClick={onSelect}>
      <div className="customer-card-header">
        <h3>{customer.customerName}</h3>
        <span className={`status-badge ${getStatusClass(customer.status)}`}>
          {getStatusLabel(customer.status)}
        </span>
      </div>
      
      <div className="customer-card-content">
        {customer.phone && (
          <div className="customer-info">
            <span className="info-label">Phone:</span>
            <span>{customer.phone}</span>
          </div>
        )}
        
        {customer.email && (
          <div className="customer-info">
            <span className="info-label">Email:</span>
            <span>{customer.email}</span>
          </div>
        )}
        
        {customer.notes && (
          <div className="customer-info notes">
            <span className="info-label">Notes:</span>
            <span>{customer.notes.substring(0, 100)}{customer.notes.length > 100 ? '...' : ''}</span>
          </div>
        )}

        <div className="customer-links">
          {customer.driveLink && (
            <a href={customer.driveLink} target="_blank" rel="noopener noreferrer" 
               onClick={(e) => e.stopPropagation()} className="link-icon" title="Drive">
              <FaFolder />
            </a>
          )}
          {customer.githubLink && (
            <a href={customer.githubLink} target="_blank" rel="noopener noreferrer" 
               onClick={(e) => e.stopPropagation()} className="link-icon" title="GitHub">
              <FaGithub />
            </a>
          )}
          {customer.serverUrl && (
            <a href={customer.serverUrl} target="_blank" rel="noopener noreferrer" 
               onClick={(e) => e.stopPropagation()} className="link-icon" title="Server">
              <FaServer />
            </a>
          )}
        </div>
      </div>
      
      <div className="customer-card-actions">
        <button 
          className="btn btn-edit" 
          onClick={(e) => {
            e.stopPropagation();
            onEdit(customer);
          }}
        >
          <FiEdit2 />
        </button>
        <button 
          className="btn btn-delete" 
          onClick={(e) => {
            e.stopPropagation();
            onDelete(customer.id);
          }}
        >
          <FiTrash2 />
        </button>
      </div>
    </div>
  );
};

export default CustomerCard;