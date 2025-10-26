import React, { useState, useEffect } from 'react';
import { useEmployeeContext } from '../../contexts/EmployeeContext';
import { EmployeeStatus, PaymentType } from '../../services/employeeService';
import './EmployeeSearch.css';

const EmployeeSearch: React.FC = () => {
  const { searchEmployees, fetchEmployees } = useEmployeeContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<EmployeeStatus | ''>('');
  const [paymentTypeFilter, setPaymentTypeFilter] = useState<PaymentType | ''>('');

  // Implement live search with debouncing
  useEffect(() => {
    // Set up debounce timer
    const timeoutId = setTimeout(() => {
      // Perform search when user stops typing for 300ms
      if (searchTerm || statusFilter !== '' || paymentTypeFilter !== '') {
        searchEmployees({
          searchTerm: searchTerm || undefined,
          status: statusFilter !== '' ? statusFilter : undefined,
          paymentType: paymentTypeFilter !== '' ? paymentTypeFilter : undefined
        });
      } else {
        // If all are empty, fetch all employees
        fetchEmployees();
      }
    }, 300); // 300ms delay for debouncing

    // Clean up timeout on component unmount or when dependencies change
    return () => clearTimeout(timeoutId);
  }, [searchTerm, statusFilter, paymentTypeFilter, searchEmployees, fetchEmployees]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setStatusFilter(value ? parseInt(value) as EmployeeStatus : '');
  };

  const handlePaymentTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setPaymentTypeFilter(value ? parseInt(value) as PaymentType : '');
  };

  return (
    <div className="employee-search">
      <div className="search-row">
        <div className="filter-group">
          <select
            value={statusFilter}
            onChange={handleStatusChange}
            className="status-filter"
          >
            <option value="">כל העובדים</option>
            <option value={EmployeeStatus.Active}>עובדים פעילים</option>
            <option value={EmployeeStatus.Inactive}>עובדים לא פעילים</option>
          </select>
        </div>

        <div className="filter-group">
          <select
            value={paymentTypeFilter}
            onChange={handlePaymentTypeChange}
            className="payment-filter"
          >
            <option value="">כל סוגי התשלום</option>
            <option value={PaymentType.Global}>משכורת חודשית</option>
            <option value={PaymentType.Hourly}>תשלום שעתי</option>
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

export default EmployeeSearch;