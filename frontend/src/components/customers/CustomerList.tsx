import React, { useEffect, useState } from 'react';
import { useCustomerContext } from '../../contexts/CustomerContext';
import CustomerTable from './CustomerTable';
import CustomerForm from './CustomerForm';
import CustomerSearch from './CustomerSearch';
import ConfirmationModal from '../common/ConfirmationModal';
import type { Customer } from '../../services/customerService';
import { FaPlus, FaTimes } from 'react-icons/fa';
import './CustomerList.css';

interface CustomerListProps {
  sidebarOpen?: boolean;
}

const CustomerList: React.FC<CustomerListProps> = ({ sidebarOpen }) => {
  const { 
    customers, 
    loading, 
    error, 
    fetchCustomers, 
    deleteCustomer, 
    selectCustomer,
    selectedCustomer,
    clearError 
  } = useCustomerContext();
  
  const [showForm, setShowForm] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    isOpen: boolean;
    customerId: number | null;
    customerName: string;
  }>({ isOpen: false, customerId: null, customerName: '' });

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const handleAddNew = () => {
    setEditingCustomer(null);
    setShowForm(true);
  };

  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer);
    setShowForm(true);
  };

  const handleDelete = (id: number) => {
    const customer = customers.find(c => c.id === id);
    if (customer) {
      setDeleteConfirmation({
        isOpen: true,
        customerId: id,
        customerName: customer.customerName
      });
    }
  };

  const confirmDelete = async () => {
    if (deleteConfirmation.customerId) {
      try {
        await deleteCustomer(deleteConfirmation.customerId);
        setDeleteConfirmation({ isOpen: false, customerId: null, customerName: '' });
      } catch (err) {
        console.error('Failed to delete customer:', err);
      }
    }
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingCustomer(null);
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingCustomer(null);
    fetchCustomers();
  };

  return (
    <div className="customer-list-container">
      <div className="customer-list-header">
        <h1>לקוחות</h1>
        <button className="btn btn-primary" onClick={handleAddNew}>
          <FaPlus />
          הוסף לקוח חדש
        </button>
      </div>

      <CustomerSearch />

      {error && (
        <div className="error-message">
          {error}
          <button onClick={clearError} className="btn-close">
            <FaTimes />
          </button>
        </div>
      )}

      {loading && <div className="loading">טוען לקוחות...</div>}

      {!loading && customers.length === 0 && (
        <div className="no-customers">
          <p>לא נמצאו לקוחות.</p>
          <p>לחץ על "הוסף לקוח חדש" כדי ליצור את הלקוח הראשון שלך.</p>
        </div>
      )}

      <CustomerTable
        customers={customers}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onSelect={selectCustomer}
        selectedCustomer={selectedCustomer}
        sidebarOpen={sidebarOpen}
      />

      {showForm && (
        <CustomerForm
          customer={editingCustomer}
          onClose={handleFormClose}
          onSuccess={handleFormSuccess}
        />
      )}

      <ConfirmationModal
        isOpen={deleteConfirmation.isOpen}
        onClose={() => setDeleteConfirmation({ isOpen: false, customerId: null, customerName: '' })}
        onConfirm={confirmDelete}
        title="מחיקת לקוח"
        message={`האם אתה בטוח שברצונך למחוק את הלקוח "${deleteConfirmation.customerName}"? פעולה זו לא ניתנת לביטול.`}
        confirmText="מחק"
        cancelText="ביטול"
        confirmButtonClass="btn-danger"
      />
    </div>
  );
};

export default CustomerList;