import React from 'react';
import type { Project } from '../../services/projectService';
import MonthlyChargesScreen from './monthly-charges/MonthlyChargesScreen';
import { FaArrowRight } from 'react-icons/fa';
import './ProjectPayments.css';

interface ProjectMonthlyChargesProps {
  selectedProject: Project | null;
  onSelectProject: (project: Project | null) => void;
  completedProjects: Project[];
}

const ProjectMonthlyCharges: React.FC<ProjectMonthlyChargesProps> = ({
  selectedProject,
  onSelectProject,
  completedProjects
}) => {
  const handleProjectSelect = (project: Project) => {
    onSelectProject(project);
  };

  const handleBack = () => {
    onSelectProject(null);
  };

  if (!selectedProject) {
    return (
      <div className="project-payments-container">
        <div className="project-selection">
          <h2>ניהול חיובים חודשיים</h2>
          <p className="instruction-text">
            בחר פרויקט כדי לנהל את החיובים החודשיים שלו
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
                        'לא הוגדר'}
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
      <MonthlyChargesScreen
        project={selectedProject}
        onBack={handleBack}
      />
    </div>
  );
};

export default ProjectMonthlyCharges;