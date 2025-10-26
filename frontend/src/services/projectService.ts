import api from './api';

export enum ProjectStatus {
  InitialMeeting = 1,
  Specification = 2,
  Quote = 3,
  ClientApproval = 4,
  Development = 5,
  Delivery = 6,
  Completed = 7,
  Cancelled = 8
}

export interface WorkTeamMember {
  id?: number;
  projectId?: number;
  employeeId: number;
  employeeName?: string;
  hours: number;
  hourlyRate?: number;
  notes?: string;
}

export interface Project {
  id: number;
  projectName: string;
  customerId?: number;
  customerName?: string;
  creationDate: string;
  description?: string;
  status: ProjectStatus;
  statusDisplay: string;
  closingAmount?: number;
  closingDate?: string;
  closingComments?: string;
  quoteAmount?: number;
  totalHours?: number;
  estimatedCost?: number;
  estimatedProfitability?: number;
  workTeam?: WorkTeamMember[];
  createdAt: string;
  updatedAt: string;
}

export type CreateProject = {
  projectName: string;
  customerId?: number;
  creationDate: string;
  description?: string;
  status: ProjectStatus;
  closingAmount?: number;
  closingDate?: string;
  closingComments?: string;
  quoteAmount?: number;
  workTeam?: WorkTeamMember[];
}

export type UpdateProject = {
  projectName: string;
  customerId?: number;
  creationDate: string;
  description?: string;
  status: ProjectStatus;
  closingAmount?: number;
  closingDate?: string;
  closingComments?: string;
  quoteAmount?: number;
  workTeam?: WorkTeamMember[];
}

export type ProjectFilter = {
  searchTerm?: string;
  status?: ProjectStatus;
  fromDate?: string;
  toDate?: string;
}

const projectService = {
  getAll: async (): Promise<Project[]> => {
    const response = await api.get<Project[]>('/project');
    return response.data;
  },

  getById: async (id: number): Promise<Project> => {
    const response = await api.get<Project>(`/project/${id}`);
    return response.data;
  },

  search: async (filter: ProjectFilter): Promise<Project[]> => {
    const response = await api.post<Project[]>('/project/search', filter);
    return response.data;
  },

  create: async (project: CreateProject): Promise<Project> => {
    const response = await api.post<Project>('/project', project);
    return response.data;
  },

  update: async (id: number, project: UpdateProject): Promise<Project> => {
    const response = await api.put<Project>(`/project/${id}`, project);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/project/${id}`);
  },

  updateWorkTeam: async (projectId: number, workTeam: WorkTeamMember[]): Promise<Project> => {
    const response = await api.put<Project>(`/project/${projectId}/work-team`, { workTeam });
    return response.data;
  },

  calculateCost: async (projectId: number): Promise<{ cost: number; profitability: number }> => {
    const response = await api.get<{ cost: number; profitability: number }>(`/project/${projectId}/calculate`);
    return response.data;
  }
};

export default projectService;