import React, { useState, useEffect } from 'react';
import { useExpenseContext } from '../../contexts/ExpenseContext';
import { useEmployeeContext } from '../../contexts/EmployeeContext';
import ExpenseForm from './ExpenseForm';
import ExpenseTable from './ExpenseTable';
import ExpenseSearch from './ExpenseSearch';
import SalariesTable from './SalariesTable';
import { ExpenseType } from '../../services/expenseService';
import type { Expense, CreateExpense, UpdateExpense } from '../../services/expenseService';
import { FaPlus, FaTimes } from 'react-icons/fa';
import './ExpensesList.css';

type TabType = 'expenses' | 'salaries';

const ExpensesList: React.FC = () => {
  const {
    expenses,
    loading,
    error,
    fetchExpenses,
    createExpense,
    updateExpense,
    deleteExpense,
    uploadAttachment,
    deleteAttachment,
    clearError
  } = useExpenseContext();

  const { fetchEmployees } = useEmployeeContext();

  const [showForm, setShowForm] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('expenses');
  const [selectedDate, setSelectedDate] = useState({
    year: new Date().getFullYear(),
    month: new Date().getMonth() + 1
  });
  const [salarySearchTerm, setSalarySearchTerm] = useState('');

  useEffect(() => {
    fetchExpenses();
    fetchEmployees(); // For automatic expenses
  }, [fetchExpenses, fetchEmployees]);

  const handleAddExpense = () => {
    setEditingExpense(null);
    setShowForm(true);
  };

  const handleEditExpense = (expense: Expense) => {
    if (!expense.isAutomatic) {
      setEditingExpense(expense);
      setShowForm(true);
    }
  };

  const handleDeleteExpense = async (id: number) => {
    if (window.confirm('האם אתה בטוח שברצונך למחוק הוצאה זו?')) {
      try {
        await deleteExpense(id);
      } catch (error) {
        console.error('Error deleting expense:', error);
      }
    }
  };

  const handleFormSubmit = async (data: CreateExpense | UpdateExpense) => {
    try {
      if (editingExpense) {
        await updateExpense(editingExpense.id, data as UpdateExpense);
      } else {
        await createExpense(data as CreateExpense);
      }
      setShowForm(false);
      setEditingExpense(null);
    } catch (error) {
      console.error('Error saving expense:', error);
    }
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingExpense(null);
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('he-IL', {
      style: 'currency',
      currency: 'ILS'
    }).format(amount);
  };

  return (
    <div className="expenses-container">
      <div className="expenses-header">
        <h1>ניהול הוצאות</h1>

        {activeTab === 'expenses' && (
          <button
            className="btn btn-primary"
            onClick={handleAddExpense}
          >
            <FaPlus />
            רשום הוצאה חדשה
          </button>
        )}
      </div>

      {error && (
        <div className="error-message">
          {error}
          <button onClick={clearError} className="btn-close">
            <FaTimes />
          </button>
        </div>
      )}

      {/* Search and Filter Section */}
      <ExpenseSearch
        activeTab={activeTab}
        onSearchChange={activeTab === 'salaries' ? setSalarySearchTerm : undefined}
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
      />

      {/* Tabs Navigation */}
      <div className="section-tabs">
        <button
          className={`tab-btn ${activeTab === 'expenses' ? 'active' : ''}`}
          onClick={() => setActiveTab('expenses')}
        >
          הוצאות
        </button>
        <button
          className={`tab-btn ${activeTab === 'salaries' ? 'active' : ''}`}
          onClick={() => setActiveTab('salaries')}
        >
          משכורות
        </button>
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {activeTab === 'expenses' ? (
          <div className="expenses-content">
            <ExpenseTable
              expenses={expenses.filter(e => {
                if (e.isAutomatic) return false;

                // Apply month/year filter only if not searching
                // When searching, the search results are already filtered
                const expenseDate = new Date(e.expenseDate);
                const matchesDate = expenseDate.getFullYear() === selectedDate.year &&
                                  expenseDate.getMonth() + 1 === selectedDate.month;

                return matchesDate;
              })}
              onEdit={handleEditExpense}
              onDelete={handleDeleteExpense}
              loading={loading}
            />
          </div>
        ) : (
          <div className="salaries-content">
            <SalariesTable
              year={selectedDate.year}
              month={selectedDate.month}
              searchTerm={salarySearchTerm}
            />
          </div>
        )}
      </div>

      {showForm && (
        <ExpenseForm
          expense={editingExpense}
          onSubmit={handleFormSubmit}
          onCancel={handleFormCancel}
          onUploadAttachment={uploadAttachment}
          onDeleteAttachment={deleteAttachment}
        />
      )}
    </div>
  );
};

export default ExpensesList;