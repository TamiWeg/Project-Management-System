import React from 'react';
import type { Project } from '../../services/projectService';
import { ProjectStatus } from '../../services/projectService';
import { FaEdit, FaTrashAlt, FaInfoCircle } from 'react-icons/fa';
import './ProjectTable.css';

interface ProjectTableProps {
  projects: Project[];
  onEdit: (project: Project) => void;
  onDelete: (id: number) => void;
  onSelect: (project: Project | null) => void;
  selectedProject: Project | null;
  sidebarOpen?: boolean;
}

const ProjectTable: React.FC<ProjectTableProps> = ({
  projects,
  onEdit,
  onDelete,
  onSelect,
  selectedProject,
  sidebarOpen
}) => {
  const getStatusLabel = (status: ProjectStatus): string => {
    const statusLabels: Record<ProjectStatus, string> = {
      [ProjectStatus.InitialMeeting]: 'פגישה ראשונית',
      [ProjectStatus.Specification]: 'אפיון',
      [ProjectStatus.Quote]: 'הצעת מחיר',
      [ProjectStatus.ClientApproval]: 'אישור לקוח',
      [ProjectStatus.Development]: 'פיתוח',
      [ProjectStatus.Delivery]: 'מסירה',
      [ProjectStatus.Completed]: 'הושלם',
      [ProjectStatus.Cancelled]: 'בוטל'
    };
    return statusLabels[status] || 'לא ידוע';
  };

  const getStatusClass = (status: ProjectStatus): string => {
    const statusClasses: Record<ProjectStatus, string> = {
      [ProjectStatus.InitialMeeting]: 'status-initial',
      [ProjectStatus.Specification]: 'status-spec',
      [ProjectStatus.Quote]: 'status-quote',
      [ProjectStatus.ClientApproval]: 'status-approval',
      [ProjectStatus.Development]: 'status-development',
      [ProjectStatus.Delivery]: 'status-delivery',
      [ProjectStatus.Completed]: 'status-completed',
      [ProjectStatus.Cancelled]: 'status-cancelled'
    };
    return statusClasses[status] || '';
  };

  const formatDate = (dateString: string): string => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('he-IL');
  };

  const formatCurrency = (amount?: number): string => {
    if (!amount) return '-';
    return new Intl.NumberFormat('he-IL', {
      style: 'currency',
      currency: 'ILS'
    }).format(amount);
  };


  const renderMobileCard = (project: Project) => (
    <div key={project.id} className="mobile-table-card">
      <div className="mobile-card-header">
        <div>
          <h3 className="mobile-card-title">{project.projectName}</h3>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '4px' }}>
            <span className={`status-badge ${getStatusClass(project.status)}`}>
              {getStatusLabel(project.status)}
            </span>
          </div>
        </div>
        <div className="mobile-card-actions">
          <button
            className="action-btn details-btn"
            onClick={() => onSelect(project)}
            title="פרטי פרויקט"
          >
            <FaInfoCircle />
          </button>
          <button
            className="action-btn edit-btn"
            onClick={() => onEdit(project)}
            title="ערוך"
          >
            <FaEdit />
          </button>
          <button
            className="action-btn delete-btn"
            onClick={() => onDelete(project.id)}
            title="מחק"
          >
            <FaTrashAlt />
          </button>
        </div>
      </div>
      <div className="mobile-card-body">
        <div className="mobile-field">
          <span className="mobile-field-label">לקוח</span>
          <span className="mobile-field-value">{project.customerName || '-'}</span>
        </div>
        {project.status === ProjectStatus.Quote && (
          <div className="mobile-field">
            <span className="mobile-field-label">סכום הצעת מחיר</span>
            <span className="mobile-field-value">{formatCurrency(project.quoteAmount)}</span>
          </div>
        )}
        <div className="mobile-field">
          <span className="mobile-field-label">שעות עבודה</span>
          <span className="mobile-field-value">
            {project.totalHours ? `${project.totalHours} שעות` : '-'}
          </span>
        </div>
        <div className="mobile-field">
          <span className="mobile-field-label">עלות משוערת</span>
          <span className="mobile-field-value">{formatCurrency(project.estimatedCost)}</span>
        </div>
        <div className="mobile-field">
          <span className="mobile-field-label">רווחיות משוערת</span>
          <span className={`mobile-field-value ${project.estimatedProfitability && project.estimatedProfitability > 0 ? 'positive' : 'negative'}`}>
            {formatCurrency(project.estimatedProfitability)}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div className={`project-table-container ${sidebarOpen ? 'sidebar-open' : ''}`}>
      {/* Desktop Table */}
      <div className="table-wrapper desktop-table">
        <table className="project-table">
          <thead>
            <tr>
              <th>שם הפרויקט</th>
              <th>לקוח</th>
              <th>סטטוס</th>
              <th>סכום הצעת מחיר</th>
              <th>שעות עבודה</th>
              <th>עלות משוערת</th>
              <th>רווחיות משוערת</th>
              <th>פעולות</th>
            </tr>
          </thead>
        <tbody>
          {projects.map((project) => (
            <tr
              key={project.id}
              className={selectedProject?.id === project.id ? 'selected' : ''}
            >
              <td className="project-name">
                <strong>{project.projectName}</strong>
              </td>
              <td>{project.customerName || '-'}</td>
              <td>
                <span className={`status-badge ${getStatusClass(project.status)}`}>
                  {getStatusLabel(project.status)}
                </span>
              </td>
              <td className="quote-amount">
                {project.status === ProjectStatus.Quote ? formatCurrency(project.quoteAmount) : '-'}
              </td>
              <td className="hours">
                {project.totalHours ? `${project.totalHours} שעות` : '-'}
              </td>
              <td className="cost">
                {formatCurrency(project.estimatedCost)}
              </td>
              <td className={`profitability ${project.estimatedProfitability && project.estimatedProfitability > 0 ? 'positive' : 'negative'}`}>
                {formatCurrency(project.estimatedProfitability)}
              </td>
              <td className="actions">
                <button
                  className="action-btn details-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect(project);
                  }}
                  title="פרטי פרויקט"
                >
                  <FaInfoCircle />
                </button>
                <button
                  className="action-btn edit-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(project);
                  }}
                  title="ערוך"
                >
                  <FaEdit />
                </button>
                <button
                  className="action-btn delete-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(project.id);
                  }}
                  title="מחק"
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
        {projects.map(renderMobileCard)}
      </div>
    </div>
  );
};

export default ProjectTable;