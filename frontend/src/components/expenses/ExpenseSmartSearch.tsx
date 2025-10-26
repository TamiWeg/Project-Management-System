import React, { useState, useEffect, useRef } from 'react';
import { useExpenseContext } from '../../contexts/ExpenseContext';
import { FaSearch, FaTimes } from 'react-icons/fa';
import './ExpenseSmartSearch.css';

interface ExpenseSmartSearchProps {
  activeTab: 'expenses' | 'salaries';
  onSearchChange?: (searchTerm: string) => void;
}

const ExpenseSmartSearch: React.FC<ExpenseSmartSearchProps> = ({ activeTab, onSearchChange }) => {
  const {
    smartSearch,
    getSearchSuggestions,
    searchSuggestions,
    fetchExpenses
  } = useExpenseContext();

  const [searchTerm, setSearchTerm] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target as Node) &&
        !searchInputRef.current?.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (activeTab === 'expenses') {
        if (searchTerm.length >= 2) {
          getSearchSuggestions(searchTerm);
          setShowSuggestions(true);
        } else if (searchTerm.length === 0) {
          fetchExpenses();
        }
      } else {
        // For salaries tab, just notify parent about search change
        if (onSearchChange) {
          onSearchChange(searchTerm);
        }
      }
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [searchTerm, getSearchSuggestions, fetchExpenses, activeTab, onSearchChange]);

  const handleSearch = async () => {
    if (searchTerm.trim()) {
      if (activeTab === 'expenses') {
        await smartSearch(searchTerm);
        setShowSuggestions(false);
      } else if (onSearchChange) {
        onSearchChange(searchTerm);
        setShowSuggestions(false);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const items = searchSuggestions;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev < items.length - 1 ? prev + 1 : prev));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev > 0 ? prev - 1 : -1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && selectedIndex < items.length) {
        handleSelectSuggestion(items[selectedIndex]);
      } else {
        handleSearch();
      }
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
      setSelectedIndex(-1);
    }
  };

  const handleSelectSuggestion = (suggestion: string) => {
    setSearchTerm(suggestion);
    setShowSuggestions(false);
    setSelectedIndex(-1);
    if (activeTab === 'expenses') {
      smartSearch(suggestion);
    } else if (onSearchChange) {
      onSearchChange(suggestion);
    }
  };

  const handleClearSearch = () => {
    setSearchTerm('');
    setShowSuggestions(false);
    if (activeTab === 'expenses') {
      fetchExpenses();
    } else if (onSearchChange) {
      onSearchChange('');
    }
  };

  const handleFocus = () => {
    if (activeTab === 'expenses' && searchTerm.length >= 2 && searchSuggestions.length > 0) {
      setShowSuggestions(true);
    }
  };

  return (
    <div className="smart-search-container">
      <div className="search-box">
        <div className="search-input-wrapper">
          <FaSearch className="search-icon" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={handleFocus}
            placeholder={activeTab === 'expenses'
              ? "חפש לפי תיאור, סכום, תאריך או סוג הוצאה..."
              : "חפש לפי שם עובד..."}
            className="search-input"
          />
          {searchTerm && (
            <button
              className="clear-btn"
              onClick={handleClearSearch}
              title="נקה חיפוש"
            >
              <FaTimes />
            </button>
          )}
        </div>
      </div>

      {/* Search suggestions dropdown - only for expenses */}
      {activeTab === 'expenses' && showSuggestions && searchSuggestions.length > 0 && (
        <div ref={suggestionsRef} className="search-dropdown">
          <div className="dropdown-header">הצעות</div>
          <div className="dropdown-items">
            {searchSuggestions.map((suggestion, index) => (
              <div
                key={index}
                className={`dropdown-item ${selectedIndex === index ? 'selected' : ''}`}
                onClick={() => handleSelectSuggestion(suggestion)}
              >
                {suggestion}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ExpenseSmartSearch;