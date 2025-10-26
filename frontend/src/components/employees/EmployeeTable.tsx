import React from 'react';
import { FaHistory, FaClock, FaEdit, FaTrashAlt } from 'react-icons/fa';
import type { Employee } from '../../services/employeeService';
import { EmployeeStatus, PaymentType } from '../../services/employeeService';
import '../customers/CustomerTable.css';
import './EmployeeTableExtensions.css';

interface EmployeeTableProps {
  employees: Employee[];
  onEdit: (employee: Employee) => void;
  onDelete: (id: number) => void;
  onSelect: (employee: Employee | null) => void;
  onShowSalaryHistory: (employee: Employee) => void;
  selectedEmployee: Employee | null;
  sidebarOpen?: boolean;
}

const EmployeeTable: React.FC<EmployeeTableProps> = ({
  employees,
  onEdit,
  onDelete,
  onSelect,
  onShowSalaryHistory,
  selectedEmployee,
  sidebarOpen = false
}) => {
  const formatCurrency = (amount: number | undefined) => {
    if (!amount) return '-';
    return new Intl.NumberFormat('he-IL', {
      style: 'currency',
      currency: 'ILS',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('he-IL');
  };

  const getStatusClass = (status: EmployeeStatus) => {
    switch (status) {
      case EmployeeStatus.Active:
        return 'status-active';
      case EmployeeStatus.Inactive:
        return 'status-inactive';
      default:
        return '';
    }
  };

  const getStatusLabel = (status: EmployeeStatus) => {
    switch (status) {
      case EmployeeStatus.Active:
        return 'פעיל';
      case EmployeeStatus.Inactive:
        return 'לא פעיל';
      default:
        return 'לא ידוע';
    }
  };

  const getPaymentTypeText = (paymentType: PaymentType | undefined) => {
    if (!paymentType) return '-';
    return paymentType === PaymentType.Global ? 'משכורת חודשית' : 'תשלום שעתי';
  };

  const getCurrentSalaryInfo = (employee: Employee) => {
    if (!employee.currentSalary) {
      return <span className="no-salary">לא הוגדרה משכורת</span>;
    }

    const { currentSalary } = employee;
    const amountText = formatCurrency(currentSalary.amount);
    const paymentTypeText = getPaymentTypeText(currentSalary.paymentType);
    
    return (
      <div className="salary-info">
        <div className="salary-amount">{amountText}</div>
        <div className="salary-type">{paymentTypeText}</div>
        {employee.currentHourlyWage && (
          <div className="hourly-wage">
            <FaClock className="icon" />
            {formatCurrency(employee.currentHourlyWage)}/שעה
          </div>
        )}
      </div>
    );
  };

  const renderMobileCard = (employee: Employee) => (
    <div key={employee.id} className="mobile-table-card">
      <div className="mobile-card-header">
        <div>
          <h3 className="mobile-card-title">{employee.employeeName}</h3>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '4px' }}>
            <span className={`status-badge ${getStatusClass(employee.status)}`}>
              {getStatusLabel(employee.status)}
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              התחילה: {formatDate(employee.startDate)}
            </span>
          </div>
        </div>
        <div className="mobile-card-actions">
          <button
            className="action-btn history-btn"
            onClick={() => onShowSalaryHistory(employee)}
            title="היסטוריית משכורות"
          >
            <FaHistory />
          </button>
          <button
            className="action-btn edit-btn"
            onClick={() => onEdit(employee)}
            title="ערוך עובד"
          >
            <FaEdit />
          </button>
          <button
            className="action-btn delete-btn"
            onClick={() => onDelete(employee.id)}
            title="מחק עובד"
          >
            <FaTrashAlt />
          </button>
        </div>
      </div>
      <div className="mobile-card-body">
        <div className="mobile-field">
          <span className="mobile-field-label">תפקיד</span>
          <span className="mobile-field-value">{employee.position || '-'}</span>
        </div>
        <div className="mobile-field">
          <span className="mobile-field-label">טלפון</span>
          <span className="mobile-field-value">{employee.phone || '-'}</span>
        </div>
        <div className="mobile-field">
          <span className="mobile-field-label">אימייל</span>
          <span className="mobile-field-value">{employee.email || '-'}</span>
        </div>
        <div className="mobile-field">
          <span className="mobile-field-label">כתובת</span>
          <span className="mobile-field-value">{employee.address || '-'}</span>
        </div>
        <div className="mobile-field" style={{ gridColumn: '1 / -1' }}>
          <span className="mobile-field-label">משכורת נוכחית</span>
          <div className="mobile-field-value">
            {getCurrentSalaryInfo(employee)}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className={`customer-table-container ${sidebarOpen ? 'sidebar-open' : ''}`}>
      {/* Desktop Table */}
      <div className={`table-wrapper desktop-table ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <table className={`customer-table ${sidebarOpen ? 'sidebar-open' : ''}`}>
          <thead>
            <tr>
              <th>שם עובד</th>
              <th>תפקיד</th>
              <th>טלפון</th>
              <th>אימייל</th>
              <th>כתובת</th>
              <th>משכורת נוכחית</th>
              <th>סטטוס</th>
              <th>פעולות</th>
            </tr>
          </thead>
          <tbody>
            {employees.map(employee => (
              <tr 
                key={employee.id}
                className={`customer-row ${selectedEmployee?.id === employee.id ? 'selected' : ''}`}
                onClick={() => onSelect(employee)}
              >
                <td className="customer-name">
                  <strong>{employee.employeeName}</strong>
                  <div className="created-date">
                    התחילה: {formatDate(employee.startDate)}
                  </div>
                </td>
                <td>{employee.position || '-'}</td>
                <td>{employee.phone || '-'}</td>
                <td>{employee.email || '-'}</td>
                <td>{employee.address || '-'}</td>
                <td className="salary-cell">
                  {getCurrentSalaryInfo(employee)}
                </td>
                <td>
                  <span className={`status-badge ${getStatusClass(employee.status)}`}>
                    {getStatusLabel(employee.status)}
                  </span>
                </td>
                <td className="actions-cell">
                  <button
                    className="action-btn history-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      onShowSalaryHistory(employee);
                    }}
                    title="היסטוריית משכורות"
                  >
                    <FaHistory />
                  </button>
                  <button
                    className="action-btn edit-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(employee);
                    }}
                    title="ערוך עובד"
                  >
                    <FaEdit />
                  </button>
                  <button
                    className="action-btn delete-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(employee.id);
                    }}
                    title="מחק עובד"
                  >
                    <FaTrashAlt />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {/* Mobile Cards */}
      <div className="mobile-cards-container">
        {employees.map(renderMobileCard)}
      </div>
    </div>
  );
};

export default EmployeeTable;