import React, { useEffect, useState } from 'react';
import { useBillingTypeDefinitionContext } from '../../contexts/BillingTypeDefinitionContext';
import BillingTypeDefinitionTable from './BillingTypeDefinitionTable';
import BillingTypeDefinitionForm from './BillingTypeDefinitionForm';
import ConfirmationModal from '../common/ConfirmationModal';
import type { BillingTypeDefinition } from '../../services/billingTypeDefinitionService';
import { FaPlus, FaTimes } from 'react-icons/fa';
import './BillingTypeDefinitionList.css';

const BillingTypeDefinitionList: React.FC = () => {
  const {
    billingTypes,
    loading,
    error,
    fetchBillingTypes,
    deleteBillingType,
    selectBillingType,
    selectedBillingType,
    clearError
  } = useBillingTypeDefinitionContext();

  const [showForm, setShowForm] = useState(false);
  const [editingBillingType, setEditingBillingType] = useState<BillingTypeDefinition | null>(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    isOpen: boolean;
    billingTypeId: number | null;
    billingTypeName: string;
  }>({ isOpen: false, billingTypeId: null, billingTypeName: '' });

  useEffect(() => {
    fetchBillingTypes();
  }, [fetchBillingTypes]);

  const handleAddNew = () => {
    setEditingBillingType(null);
    setShowForm(true);
  };

  const handleEdit = (billingType: BillingTypeDefinition) => {
    setEditingBillingType(billingType);
    setShowForm(true);
  };

  const handleDelete = (id: number) => {
    const billingType = billingTypes.find(b => b.id === id);
    if (billingType) {
      setDeleteConfirmation({
        isOpen: true,
        billingTypeId: id,
        billingTypeName: billingType.name
      });
    }
  };

  const confirmDelete = async () => {
    if (deleteConfirmation.billingTypeId) {
      try {
        await deleteBillingType(deleteConfirmation.billingTypeId);
        setDeleteConfirmation({ isOpen: false, billingTypeId: null, billingTypeName: '' });
      } catch (err) {
        console.error('Failed to delete billing type:', err);
      }
    }
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingBillingType(null);
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingBillingType(null);
    fetchBillingTypes();
  };

  return (
    <div className="billing-type-list-container">
      <div className="billing-type-list-header">
        <h1>סוגי חיוב</h1>
        <button className="btn btn-primary" onClick={handleAddNew}>
          <FaPlus />
          הוסף סוג חיוב חדש
        </button>
      </div>

      {error && (
        <div className="error-message">
          {error}
          <button onClick={clearError} className="btn-close">
            <FaTimes />
          </button>
        </div>
      )}

      {loading ? (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>טוען סוגי חיוב...</p>
        </div>
      ) : (
        <BillingTypeDefinitionTable
          billingTypes={billingTypes}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}

      {showForm && (
        <BillingTypeDefinitionForm
          billingType={editingBillingType}
          onSuccess={handleFormSuccess}
          onCancel={handleFormClose}
        />
      )}

      <ConfirmationModal
        isOpen={deleteConfirmation.isOpen}
        title="מחיקת סוג חיוב"
        message={`האם אתה בטוח שברצונך למחוק את סוג החיוב "${deleteConfirmation.billingTypeName}"?`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteConfirmation({ isOpen: false, billingTypeId: null, billingTypeName: '' })}
      />
    </div>
  );
};

export default BillingTypeDefinitionList;