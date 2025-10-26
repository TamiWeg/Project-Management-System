import React, { useEffect, useState } from 'react';
import { useEmployeeContext } from '../../contexts/EmployeeContext';
import EmployeeTable from './EmployeeTable';
import EmployeeForm from './EmployeeForm';
import EmployeeSearch from './EmployeeSearch';
import SalaryHistoryModal from './SalaryHistoryModal';
import ConfirmationModal from '../common/ConfirmationModal';
import type { Employee } from '../../services/employeeService';
import { FaPlus, FaTimes } from 'react-icons/fa';
import './EmployeeList.css';

interface EmployeeListProps {
  sidebarOpen?: boolean;
}

const EmployeeList: React.FC<EmployeeListProps> = ({ sidebarOpen }) => {
  const { 
    employees, 
    loading, 
    error, 
    fetchEmployees, 
    deleteEmployee, 
    selectEmployee,
    selectedEmployee,
    clearError 
  } = useEmployeeContext();
  
  const [showForm, setShowForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [showSalaryHistory, setShowSalaryHistory] = useState(false);
  const [salaryHistoryEmployee, setSalaryHistoryEmployee] = useState<Employee | null>(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    isOpen: boolean;
    employeeId: number | null;
    employeeName: string;
  }>({ isOpen: false, employeeId: null, employeeName: '' });

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const handleAddNew = () => {
    setEditingEmployee(null);
    setShowForm(true);
  };

  const handleEdit = (employee: Employee) => {
    setEditingEmployee(employee);
    setShowForm(true);
  };

  const handleDelete = (id: number) => {
    const employee = employees.find(e => e.id === id);
    if (employee) {
      setDeleteConfirmation({
        isOpen: true,
        employeeId: id,
        employeeName: employee.employeeName
      });
    }
  };

  const confirmDelete = async () => {
    if (deleteConfirmation.employeeId) {
      try {
        await deleteEmployee(deleteConfirmation.employeeId);
        setDeleteConfirmation({ isOpen: false, employeeId: null, employeeName: '' });
      } catch (err) {
        console.error('Failed to delete employee:', err);
      }
    }
  };

  const handleShowSalaryHistory = (employee: Employee) => {
    setSalaryHistoryEmployee(employee);
    setShowSalaryHistory(true);
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingEmployee(null);
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingEmployee(null);
    fetchEmployees();
  };

  const handleSalaryHistoryClose = () => {
    setShowSalaryHistory(false);
    setSalaryHistoryEmployee(null);
  };

  return (
    <div className="employee-list-container">
      <div className="employee-list-header">
        <h1>עובדים</h1>
        <button className="btn btn-primary" onClick={handleAddNew}>
          <FaPlus />
          הוסף עובד חדש
        </button>
      </div>

      <EmployeeSearch />

      {error && (
        <div className="error-message">
          {error}
          <button onClick={clearError} className="btn-close">
            <FaTimes />
          </button>
        </div>
      )}

      {loading && <div className="loading">טוען עובדים...</div>}

      {!loading && employees.length === 0 && (
        <div className="no-employees">
          <p>לא נמצאו עובדים.</p>
          <p>לחץ על "הוסף עובד חדש" כדי ליצור את העובד הראשון שלך.</p>
        </div>
      )}

      <EmployeeTable
        employees={employees}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onSelect={selectEmployee}
        onShowSalaryHistory={handleShowSalaryHistory}
        selectedEmployee={selectedEmployee}
        sidebarOpen={sidebarOpen}
      />

      {showForm && (
        <EmployeeForm
          employee={editingEmployee}
          onClose={handleFormClose}
          onSuccess={handleFormSuccess}
        />
      )}

      {showSalaryHistory && salaryHistoryEmployee && (
        <SalaryHistoryModal
          employee={salaryHistoryEmployee}
          isOpen={showSalaryHistory}
          onClose={handleSalaryHistoryClose}
        />
      )}

      <ConfirmationModal
        isOpen={deleteConfirmation.isOpen}
        onClose={() => setDeleteConfirmation({ isOpen: false, employeeId: null, employeeName: '' })}
        onConfirm={confirmDelete}
        title="מחיקת עובד"
        message={`האם אתה בטוח שברצונך למחוק את העובד "${deleteConfirmation.employeeName}"? פעולה זו לא ניתנת לביטול.`}
        confirmText="מחק"
        cancelText="ביטול"
        confirmButtonClass="btn-danger"
      />
    </div>
  );
};

export default EmployeeList;