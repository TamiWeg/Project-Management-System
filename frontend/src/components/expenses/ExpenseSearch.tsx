import React, { useState, useEffect, useCallback } from 'react';
import { useExpenseContext } from '../../contexts/ExpenseContext';
import { FaSearch } from 'react-icons/fa';
import './ExpenseSearch.css';

interface ExpenseSearchProps {
  activeTab: 'expenses' | 'salaries';
  onSearchChange?: (searchTerm: string) => void;
  selectedDate: { year: number; month: number };
  onDateChange: (date: { year: number; month: number }) => void;
}

const ExpenseSearch: React.FC<ExpenseSearchProps> = ({
  activeTab,
  onSearchChange,
  selectedDate,
  onDateChange
}) => {
  const { smartSearch, fetchExpenses, getSearchSuggestions } = useExpenseContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [searchTimer, setSearchTimer] = useState<NodeJS.Timeout | null>(null);

  // Debounced search for expenses tab
  useEffect(() => {
    if (searchTimer) {
      clearTimeout(searchTimer);
    }

    const timer = setTimeout(() => {
      if (activeTab === 'expenses') {
        if (searchTerm.trim()) {
          smartSearch(searchTerm);
        } else {
          fetchExpenses();
        }
      } else if (onSearchChange) {
        onSearchChange(searchTerm);
      }
    }, 300);

    setSearchTimer(timer);

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [searchTerm, activeTab]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleMonthChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onDateChange({
      ...selectedDate,
      month: parseInt(e.target.value)
    });
  };

  const handleYearChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onDateChange({
      ...selectedDate,
      year: parseInt(e.target.value)
    });
  };

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - 2 + i);

  const months = [
    { value: 1, label: 'ינואר' },
    { value: 2, label: 'פברואר' },
    { value: 3, label: 'מרץ' },
    { value: 4, label: 'אפריל' },
    { value: 5, label: 'מאי' },
    { value: 6, label: 'יוני' },
    { value: 7, label: 'יולי' },
    { value: 8, label: 'אוגוסט' },
    { value: 9, label: 'ספטמבר' },
    { value: 10, label: 'אוקטובר' },
    { value: 11, label: 'נובמבר' },
    { value: 12, label: 'דצמבר' }
  ];

  return (
    <div className="expense-search">
      <div className="search-row">
        {/* Month selector */}
        <div className="search-field">
          <select
            value={selectedDate.month}
            onChange={handleMonthChange}
            className="search-select"
          >
            {months.map(month => (
              <option key={month.value} value={month.value}>
                {month.label}
              </option>
            ))}
          </select>
        </div>

        {/* Year selector */}
        <div className="search-field">
          <select
            value={selectedDate.year}
            onChange={handleYearChange}
            className="search-select"
          >
            {years.map(year => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>

        {/* Search field - takes more space */}
        <div className="search-field search-main">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder={
              activeTab === 'expenses'
                ? 'חיפוש לפי תיאור, סכום או סוג הוצאה...'
                : 'חיפוש לפי שם עובד...'
            }
            value={searchTerm}
            onChange={handleSearchChange}
            className="search-input"
          />
        </div>
      </div>
    </div>
  );
};

export default ExpenseSearch;