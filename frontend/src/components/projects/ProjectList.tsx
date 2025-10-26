import React, { useEffect, useState } from 'react';
import { useProjectContext } from '../../contexts/ProjectContext';
import ProjectTable from './ProjectTable';
import ProjectForm from './ProjectForm';
import ProjectSearch from './ProjectSearch';
import ProjectDetails from './ProjectDetails';
import ConfirmationModal from '../common/ConfirmationModal';
import type { Project } from '../../services/projectService';
import { ProjectStatus } from '../../services/projectService';
import { FaPlus, FaTimes } from 'react-icons/fa';
import './ProjectList.css';

interface ProjectListProps {
  sidebarOpen?: boolean;
}

const ProjectList: React.FC<ProjectListProps> = ({ sidebarOpen }) => {
  const { 
    projects, 
    loading, 
    error, 
    fetchProjects, 
    deleteProject, 
    selectProject,
    selectedProject,
    clearError 
  } = useProjectContext();
  
  const [showProjectDetails, setShowProjectDetails] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    isOpen: boolean;
    projectId: number | null;
    projectName: string;
  }>({ isOpen: false, projectId: null, projectName: '' });

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const handleAddNew = () => {
    setEditingProject(null);
    setShowForm(true);
  };

  const handleEdit = (project: Project) => {
    setEditingProject(project);
    setShowForm(true);
  };

  const handleDelete = (id: number) => {
    const project = projects.find(p => p.id === id);
    if (project) {
      setDeleteConfirmation({
        isOpen: true,
        projectId: id,
        projectName: project.projectName
      });
    }
  };

  const confirmDelete = async () => {
    if (deleteConfirmation.projectId) {
      try {
        await deleteProject(deleteConfirmation.projectId);
        setDeleteConfirmation({ isOpen: false, projectId: null, projectName: '' });
      } catch (err) {
        console.error('Failed to delete project:', err);
      }
    }
  };


  const handleFormClose = () => {
    setShowForm(false);
    setEditingProject(null);
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingProject(null);
    fetchProjects();
  };

  const handleProjectClick = (project: Project) => {
    selectProject(project);
    setShowProjectDetails(true);
  };

  const handleBackFromDetails = () => {
    setShowProjectDetails(false);
    selectProject(null);
  };



  if (showProjectDetails && selectedProject) {
    return (
      <ProjectDetails
        project={selectedProject}
        onBack={handleBackFromDetails}
        onEdit={handleEdit}
      />
    );
  }

  return (
    <div className="project-list-container">
      <div className="project-list-header">
        <h1>פרויקטים</h1>
        <button className="btn btn-primary" onClick={handleAddNew}>
          <FaPlus />
          הוסף פרויקט חדש
        </button>
      </div>

      <ProjectSearch />

      {error && (
        <div className="error-message">
          {error}
          <button onClick={clearError} className="btn-close">
            <FaTimes />
          </button>
        </div>
      )}

      {loading && <div className="loading">טוען פרויקטים...</div>}

      {!loading && projects.length === 0 && (
        <div className="no-projects">
          <p>לא נמצאו פרויקטים.</p>
          <p>לחץ על "הוסף פרויקט חדש" כדי ליצור את הפרויקט הראשון שלך.</p>
        </div>
      )}

      <ProjectTable
        projects={projects}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onSelect={handleProjectClick}
        selectedProject={selectedProject}
        sidebarOpen={sidebarOpen}
      />

      {showForm && (
        <ProjectForm
          project={editingProject}
          onClose={handleFormClose}
          onSuccess={handleFormSuccess}
        />
      )}


      <ConfirmationModal
        isOpen={deleteConfirmation.isOpen}
        onClose={() => setDeleteConfirmation({ isOpen: false, projectId: null, projectName: '' })}
        onConfirm={confirmDelete}
        title="מחיקת פרויקט"
        message={`האם אתה בטוח שברצונך למחוק את הפרויקט "${deleteConfirmation.projectName}"? פעולה זו לא ניתנת לביטול.`}
        confirmText="מחק"
        cancelText="ביטול"
        confirmButtonClass="btn-danger"
      />
    </div>
  );
};

export default ProjectList;