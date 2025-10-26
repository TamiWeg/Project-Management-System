import React, { useState, useEffect } from 'react';
import type { ReportFilter } from '../../types/report.types';
import { useProjectContext } from '../../contexts/ProjectContext';
import { useCustomerContext } from '../../contexts/CustomerContext';
import { useEmployeeContext } from '../../contexts/EmployeeContext';
import reportService from '../../services/reportService';
import { FaCalendarAlt, FaFilter, FaTimes } from 'react-icons/fa';
import './ReportFilters.css';

interface ReportFiltersProps {
  filter: ReportFilter;
  onFilterChange: (filter: ReportFilter) => void;
  currentReport: string;
}

const ReportFilters: React.FC<ReportFiltersProps> = ({ filter, onFilterChange, currentReport }) => {
  const { projects } = useProjectContext();
  const { customers } = useCustomerContext();
  const { employees } = useEmployeeContext();

  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [dateRange, setDateRange] = useState<'month' | 'quarter' | 'year' | 'custom'>('month');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [selectedProjects, setSelectedProjects] = useState<number[]>([]);
  const [selectedCustomers, setSelectedCustomers] = useState<number[]>([]);
  const [selectedEmployees, setSelectedEmployees] = useState<number[]>([]);

  useEffect(() => {
    const range = reportService.getDateRange(dateRange,
      customStartDate ? new Date(customStartDate) : undefined,
      customEndDate ? new Date(customEndDate) : undefined
    );

    onFilterChange({
      ...filter,
      startDate: range.startDate,
      endDate: range.endDate
    });
  }, [dateRange, customStartDate, customEndDate]);

  const handleDateRangeChange = (range: 'month' | 'quarter' | 'year' | 'custom') => {
    setDateRange(range);
  };

  const handleApplyFilters = () => {
    onFilterChange({
      ...filter,
      projectIds: selectedProjects.length > 0 ? selectedProjects : undefined,
      customerIds: selectedCustomers.length > 0 ? selectedCustomers : undefined,
      employeeIds: selectedEmployees.length > 0 ? selectedEmployees : undefined
    });
    setShowAdvancedFilters(false);
  };

  const handleClearFilters = () => {
    setSelectedProjects([]);
    setSelectedCustomers([]);
    setSelectedEmployees([]);
    setDateRange('month');
    setCustomStartDate('');
    setCustomEndDate('');

    const range = reportService.getDateRange('month');
    onFilterChange({
      startDate: range.startDate,
      endDate: range.endDate
    });
  };

  const toggleProjectSelection = (projectId: number) => {
    setSelectedProjects(prev =>
      prev.includes(projectId)
        ? prev.filter(id => id !== projectId)
        : [...prev, projectId]
    );
  };

  const toggleCustomerSelection = (customerId: number) => {
    setSelectedCustomers(prev =>
      prev.includes(customerId)
        ? prev.filter(id => id !== customerId)
        : [...prev, customerId]
    );
  };

  const toggleEmployeeSelection = (employeeId: number) => {
    setSelectedEmployees(prev =>
      prev.includes(employeeId)
        ? prev.filter(id => id !== employeeId)
        : [...prev, employeeId]
    );
  };

  return (
    <div className="report-filters">
      <div className="filter-bar">
        <div className="date-range-selector">
          <FaCalendarAlt />
          <div className="date-range-buttons">
            <button
              className={dateRange === 'month' ? 'active' : ''}
              onClick={() => handleDateRangeChange('month')}
            >
              חודש נוכחי
            </button>
            <button
              className={dateRange === 'quarter' ? 'active' : ''}
              onClick={() => handleDateRangeChange('quarter')}
            >
              רבעון נוכחי
            </button>
            <button
              className={dateRange === 'year' ? 'active' : ''}
              onClick={() => handleDateRangeChange('year')}
            >
              שנה נוכחית
            </button>
            <button
              className={dateRange === 'custom' ? 'active' : ''}
              onClick={() => handleDateRangeChange('custom')}
            >
              טווח מותאם
            </button>
          </div>
        </div>

        {dateRange === 'custom' && (
          <div className="custom-date-inputs">
            <input
              type="date"
              value={customStartDate}
              onChange={(e) => setCustomStartDate(e.target.value)}
              placeholder="תאריך התחלה"
            />
            <span>עד</span>
            <input
              type="date"
              value={customEndDate}
              onChange={(e) => setCustomEndDate(e.target.value)}
              placeholder="תאריך סיום"
            />
          </div>
        )}

        <button
          className="advanced-filters-btn"
          onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
        >
          <FaFilter />
          <span>סינון מתקדם</span>
          {(selectedProjects.length > 0 || selectedCustomers.length > 0 || selectedEmployees.length > 0) && (
            <span className="filter-badge">
              {selectedProjects.length + selectedCustomers.length + selectedEmployees.length}
            </span>
          )}
        </button>

        {(selectedProjects.length > 0 || selectedCustomers.length > 0 || selectedEmployees.length > 0) && (
          <button className="clear-filters-btn" onClick={handleClearFilters}>
            <FaTimes />
            <span>נקה סינון</span>
          </button>
        )}
      </div>

      {showAdvancedFilters && (
        <div className="advanced-filters-panel">
          {currentReport !== 'cash-flow-forecast' && (
            <>
              <div className="filter-section">
                <h3>פרויקטים</h3>
                <div className="filter-options">
                  {projects.map(project => (
                    <label key={project.id} className="filter-option">
                      <input
                        type="checkbox"
                        checked={selectedProjects.includes(project.id)}
                        onChange={() => toggleProjectSelection(project.id)}
                      />
                      <span>{project.projectName}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="filter-section">
                <h3>לקוחות</h3>
                <div className="filter-options">
                  {customers.map(customer => (
                    <label key={customer.id} className="filter-option">
                      <input
                        type="checkbox"
                        checked={selectedCustomers.includes(customer.id)}
                        onChange={() => toggleCustomerSelection(customer.id)}
                      />
                      <span>{customer.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              {(currentReport === 'expense-analysis' || currentReport === 'project-profitability') && (
                <div className="filter-section">
                  <h3>עובדים</h3>
                  <div className="filter-options">
                    {employees.map(employee => (
                      <label key={employee.id} className="filter-option">
                        <input
                          type="checkbox"
                          checked={selectedEmployees.includes(employee.id)}
                          onChange={() => toggleEmployeeSelection(employee.id)}
                        />
                        <span>{`${employee.firstName} ${employee.lastName}`}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          <div className="filter-actions">
            <button className="apply-filters-btn" onClick={handleApplyFilters}>
              החל סינון
            </button>
            <button className="cancel-filters-btn" onClick={() => setShowAdvancedFilters(false)}>
              ביטול
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportFilters;