import React, { useState, useEffect } from 'react';
import { useCustomerContext } from '../../contexts/CustomerContext';
import { CustomerStatus } from '../../services/customerService';
import './CustomerSearch.css';

const CustomerSearch: React.FC = () => {
  const { searchCustomers, fetchCustomers } = useCustomerContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<CustomerStatus | ''>('');

  // Implement live search with debouncing
  useEffect(() => {
    // Set up debounce timer
    const timeoutId = setTimeout(() => {
      // Perform search when user stops typing for 300ms
      if (searchTerm || statusFilter !== '') {
        searchCustomers({
          searchTerm: searchTerm || undefined,
          status: statusFilter !== '' ? statusFilter : undefined
        });
      } else {
        // If both are empty, fetch all customers
        fetchCustomers();
      }
    }, 300); // 300ms delay for debouncing

    // Clean up timeout on component unmount or when dependencies change
    return () => clearTimeout(timeoutId);
  }, [searchTerm, statusFilter, searchCustomers, fetchCustomers]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setStatusFilter(value ? parseInt(value) as CustomerStatus : '');
  };

  return (
    <div className="customer-search">
      <div className="search-row">
        <div className="filter-group">
          <select
            value={statusFilter}
            onChange={handleStatusChange}
            className="status-filter"
          >
            <option value="">כל הלקוחות</option>
            <option value={CustomerStatus.Active}>לקוחות פעילים</option>
            <option value={CustomerStatus.Inactive}>לקוחות לא פעילים</option>
          </select>
        </div>
        
        <div className="search-input-group">
          <input
            type="text"
            placeholder="חפש לפי שם, טלפון או אימייל..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="search-input"
          />
        </div>
      </div>
    </div>
  );
};

export default CustomerSearch;