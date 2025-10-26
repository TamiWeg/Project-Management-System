import React, { useState, useEffect, useCallback } from 'react';
import { useProjectContext } from '../../contexts/ProjectContext';
import type { ProjectFilter } from '../../services/projectService';
import { ProjectStatus } from '../../services/projectService';
import { FaSearch, FaTimes } from 'react-icons/fa';
import './ProjectSearch.css';

const ProjectSearch: React.FC = () => {
  const { searchProjects, fetchProjects, searchFilter, setSearchFilter } = useProjectContext();
  
  const [localFilter, setLocalFilter] = useState<ProjectFilter>({
    searchTerm: '',
    status: undefined,
    fromDate: '',
    toDate: ''
  });

  // Debounce timer for text search
  const [searchTimer, setSearchTimer] = useState<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setLocalFilter(searchFilter);
  }, [searchFilter]);

  // Smart search: automatically search when filters change
  const performSearch = useCallback(() => {
    const activeFilter: ProjectFilter = {};
    
    if (localFilter.searchTerm) activeFilter.searchTerm = localFilter.searchTerm;
    if (localFilter.status !== undefined) activeFilter.status = localFilter.status;
    if (localFilter.fromDate) activeFilter.fromDate = localFilter.fromDate;
    if (localFilter.toDate) activeFilter.toDate = localFilter.toDate;

    if (Object.keys(activeFilter).length > 0) {
      searchProjects(activeFilter);
    } else {
      fetchProjects();
    }
  }, [localFilter, searchProjects, fetchProjects]);

  // Effect for smart search with debouncing for text input
  useEffect(() => {
    // Clear previous timer
    if (searchTimer) {
      clearTimeout(searchTimer);
    }

    // Set new timer for debounced search
    const timer = setTimeout(() => {
      performSearch();
    }, 300); // 300ms debounce for text input

    setSearchTimer(timer);

    // Cleanup
    return () => {
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [localFilter.searchTerm]);

  // Immediate search for dropdowns and date changes
  useEffect(() => {
    performSearch();
  }, [localFilter.status, localFilter.fromDate, localFilter.toDate]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setLocalFilter(prev => ({ ...prev, searchTerm: value }));
  };


  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value !== '' ? parseInt(e.target.value) : undefined;
    setLocalFilter(prev => ({ ...prev, status: value }));
  };

  const handleDateChange = (field: 'fromDate' | 'toDate') => (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setLocalFilter(prev => ({ ...prev, [field]: value }));
  };



  return (
    <div className="project-search">
      <div className="search-row">
        {/* Date range fields */}
        <div className="search-field date-range">
          <input
            type="date"
            placeholder="מתאריך"
            value={localFilter.fromDate}
            onChange={handleDateChange('fromDate')}
            className="search-input date-input"
            title="מתאריך"
          />
          <span className="date-separator">-</span>
          <input
            type="date"
            placeholder="עד תאריך"
            value={localFilter.toDate}
            onChange={handleDateChange('toDate')}
            className="search-input date-input"
            title="עד תאריך"
          />
        </div>


        {/* Status filter */}
        <div className="search-field">
          <select
            value={localFilter.status !== undefined ? localFilter.status : ''}
            onChange={handleStatusChange}
            className="search-select"
          >
            <option value="">סטטוס פרויקט </option>
            <option value={ProjectStatus.InitialMeeting}>פגישה ראשונית</option>
            <option value={ProjectStatus.Specification}>אפיון</option>
            <option value={ProjectStatus.Quote}>הצעת מחיר</option>
            <option value={ProjectStatus.ClientApproval}>אישור לקוח</option>
            <option value={ProjectStatus.Development}>פיתוח</option>
            <option value={ProjectStatus.Delivery}>מסירה</option>
            <option value={ProjectStatus.Completed}>הושלם</option>
            <option value={ProjectStatus.Cancelled}>בוטל</option>
          </select>
        </div>

        {/* Search field - takes more space */}
        <div className="search-field search-main">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder=" חיפוש לפי שם פרויקט או שם לקוח..."
            value={localFilter.searchTerm}
            onChange={handleSearchChange}
            className="search-input"
          />
        </div>

      </div>
    </div>
  );
};

export default ProjectSearch;