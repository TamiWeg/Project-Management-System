import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import projectService from '../services/projectService';
import type { Project, CreateProject, UpdateProject, ProjectFilter } from '../services/projectService';

interface ProjectContextType {
  projects: Project[];
  loading: boolean;
  error: string | null;
  selectedProject: Project | null;
  searchFilter: ProjectFilter;
  fetchProjects: () => Promise<void>;
  searchProjects: (filter: ProjectFilter) => Promise<void>;
  createProject: (project: CreateProject) => Promise<Project>;
  updateProject: (id: number, project: UpdateProject) => Promise<Project>;
  deleteProject: (id: number) => Promise<void>;
  selectProject: (project: Project | null) => void;
  setSearchFilter: (filter: ProjectFilter) => void;
  clearError: () => void;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

export const useProjectContext = () => {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error('useProjectContext must be used within a ProjectProvider');
  }
  return context;
};

interface ProjectProviderProps {
  children: ReactNode;
}

export const ProjectProvider: React.FC<ProjectProviderProps> = ({ children }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [searchFilter, setSearchFilter] = useState<ProjectFilter>({});

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await projectService.getAll();
      setProjects(data);
    } catch (err) {
      setError('שגיאה בטעינת פרויקטים');
      console.error('Error fetching projects:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const searchProjects = useCallback(async (filter: ProjectFilter) => {
    setLoading(true);
    setError(null);
    try {
      const data = await projectService.search(filter);
      setProjects(data);
      setSearchFilter(filter);
    } catch (err) {
      setError('שגיאה בחיפוש פרויקטים');
      console.error('Error searching projects:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const createProject = useCallback(async (project: CreateProject): Promise<Project> => {
    setError(null);
    try {
      const newProject = await projectService.create(project);
      await fetchProjects();
      return newProject;
    } catch (err) {
      setError('שגיאה ביצירת פרויקט');
      console.error('Error creating project:', err);
      throw err;
    }
  }, [fetchProjects]);

  const updateProject = useCallback(async (id: number, project: UpdateProject): Promise<Project> => {
    setError(null);
    try {
      const updatedProject = await projectService.update(id, project);
      await fetchProjects();
      return updatedProject;
    } catch (err) {
      setError('שגיאה בעדכון פרויקט');
      console.error('Error updating project:', err);
      throw err;
    }
  }, [fetchProjects]);

  const deleteProject = useCallback(async (id: number): Promise<void> => {
    setError(null);
    try {
      await projectService.delete(id);
      await fetchProjects();
    } catch (err) {
      setError('שגיאה במחיקת פרויקט');
      console.error('Error deleting project:', err);
      throw err;
    }
  }, [fetchProjects]);

  const selectProject = useCallback((project: Project | null) => {
    setSelectedProject(project);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const value: ProjectContextType = {
    projects,
    loading,
    error,
    selectedProject,
    searchFilter,
    fetchProjects,
    searchProjects,
    createProject,
    updateProject,
    deleteProject,
    selectProject,
    setSearchFilter,
    clearError
  };

  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>;
};