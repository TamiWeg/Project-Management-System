import React, { useState, useEffect } from 'react';
import type { Project } from '../../services/projectService';
import PaymentSettingsForm from './PaymentSettingsForm';
import PaymentTable from './PaymentTable';
import type { Payment } from './PaymentTable';
import { FaArrowRight } from 'react-icons/fa';
import './ProjectPayments.css';

interface ProjectPaymentsProps {
  selectedProject: Project | null;
  onSelectProject: (project: Project | null) => void;
  completedProjects: Project[]; // Now accepts all projects
}

const ProjectPayments: React.FC<ProjectPaymentsProps> = ({
  selectedProject,
  onSelectProject,
  completedProjects
}) => {
  const [showSettings, setShowSettings] = useState(false);
  const [payments, setPayments] = useState<Payment[]>([]);

  // Reset settings form when project changes
  useEffect(() => {
    if (selectedProject) {
      setShowSettings(false);
    }
  }, [selectedProject]);

  const handleProjectSelect = (project: Project) => {
    onSelectProject(project);
  };

  const handleBackToList = () => {
    onSelectProject(null);
  };

  const handleSetupPayments = () => {
    setShowSettings(true);
  };

  const handleSettingsComplete = () => {
    setShowSettings(false);
    // Force refresh of payment data by resetting and re-setting the payments
    setPayments([]);
    // The PaymentTable will automatically reload from localStorage on next render
  };

  if (!selectedProject) {
    return (
      <div className="project-payments-container">
        <div className="project-selection">
          <h2>ניהול תשלומים</h2>
          <p className="instruction-text">
            בחר פרויקט כדי לנהל את התשלומים שלו
          </p>
          
          {completedProjects.length === 0 ? (
            <div className="no-completed-projects">
              <p>אין פרויקטים שהושלמו.</p>
              <p>רק פרויקטים עם סטטוס "הושלם" מופיעים כאן.</p>
            </div>
          ) : (
            <div className="completed-projects-list">
              {completedProjects.map(project => (
                <div 
                  key={project.id}
                  className="project-card"
                  onClick={() => handleProjectSelect(project)}
                >
                  <div className="project-info">
                    <h3>{project.projectName}</h3>
                    <p className="customer-name">{project.customerName || 'ללא לקוח'}</p>
                    <p className="project-status">סטטוס: {project.statusDisplay}</p>
                    <p className="closing-amount">
                      סכום: {project.closingAmount ? 
                        new Intl.NumberFormat('he-IL', {
                          style: 'currency',
                          currency: 'ILS'
                        }).format(project.closingAmount) : 
                        'לא הוגדר'
                      }
                    </p>
                  </div>
                  <FaArrowRight className="select-arrow" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="project-payments-container">
      <div className="payment-header">
        <button 
          className="btn btn-secondary back-btn"
          onClick={handleBackToList}
        >
          <FaArrowRight style={{ transform: 'rotate(180deg)' }} />
          חזור לרשימת הפרויקטים
        </button>
        
        <div className="project-details">
          <h2>{selectedProject.projectName}</h2>
          <p>לקוח: {selectedProject.customerName || 'ללא לקוח'}</p>
          <p>סכום סגירה: {selectedProject.closingAmount ? 
            new Intl.NumberFormat('he-IL', {
              style: 'currency',
              currency: 'ILS'
            }).format(selectedProject.closingAmount) : 
            'לא הוגדר'
          }</p>
        </div>

        {!showSettings && (
          <button 
            className="btn btn-primary setup-btn"
            onClick={handleSetupPayments}
          >
            הגדרת תשלומים
          </button>
        )}
      </div>

      {showSettings ? (
        <PaymentSettingsForm
          project={selectedProject}
          onComplete={handleSettingsComplete}
          onCancel={() => setShowSettings(false)}
        />
      ) : (
        <PaymentTable
          projectId={selectedProject.id}
          project={selectedProject}
          onPaymentsChange={setPayments}
        />
      )}
    </div>
  );
};

export default ProjectPayments;