import React, { useEffect, useState } from 'react';
import { useBillingTypeDefinitionContext } from '../../contexts/BillingTypeDefinitionContext';
import { FaSearch, FaTimes, FaFilter } from 'react-icons/fa';
import './BillingTypeDefinitionSearch.css';

const BillingTypeDefinitionSearch: React.FC = () => {
  const {
    searchTerm,
    setSearchTerm,
    filterActive,
    setFilterActive,
    searchBillingTypes
  } = useBillingTypeDefinitionContext();

  const [localSearchTerm, setLocalSearchTerm] = useState(searchTerm);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (localSearchTerm !== searchTerm) {
        setSearchTerm(localSearchTerm);
        handleSearch();
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [localSearchTerm]);

  const handleSearch = () => {
    searchBillingTypes({
      searchTerm: localSearchTerm,
      isActive: filterActive
    });
  };

  const handleClear = () => {
    setLocalSearchTerm('');
    setSearchTerm('');
    setFilterActive(undefined);
    searchBillingTypes({});
  };

  const handleActiveFilterChange = (value: string) => {
    const newValue = value === 'all' ? undefined : value === 'active';
    setFilterActive(newValue);
    searchBillingTypes({
      searchTerm: localSearchTerm,
      isActive: newValue
    });
  };

  return (
    <div className="billing-type-search-container">
      <div className="search-bar">
        <div className="search-input-wrapper">
          <FaSearch className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="חיפוש לפי שם או תיאור..."
            value={localSearchTerm}
            onChange={(e) => setLocalSearchTerm(e.target.value)}
          />
          {localSearchTerm && (
            <button className="clear-search-btn" onClick={handleClear}>
              <FaTimes />
            </button>
          )}
        </div>
        <button
          className={`filter-toggle-btn ${showFilters ? 'active' : ''}`}
          onClick={() => setShowFilters(!showFilters)}
        >
          <FaFilter />
          סינון
        </button>
      </div>

      {showFilters && (
        <div className="filters-panel">
          <div className="filter-group">
            <label>סטטוס:</label>
            <div className="filter-options">
              <label className="filter-option">
                <input
                  type="radio"
                  name="status"
                  value="all"
                  checked={filterActive === undefined}
                  onChange={(e) => handleActiveFilterChange(e.target.value)}
                />
                <span>הכל</span>
              </label>
              <label className="filter-option">
                <input
                  type="radio"
                  name="status"
                  value="active"
                  checked={filterActive === true}
                  onChange={(e) => handleActiveFilterChange(e.target.value)}
                />
                <span>פעילים</span>
              </label>
              <label className="filter-option">
                <input
                  type="radio"
                  name="status"
                  value="inactive"
                  checked={filterActive === false}
                  onChange={(e) => handleActiveFilterChange(e.target.value)}
                />
                <span>לא פעילים</span>
              </label>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BillingTypeDefinitionSearch;