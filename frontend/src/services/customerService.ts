import api from './api';

export enum CustomerStatus {
  Active = 1,
  Inactive = 2
}

export interface Contact {
  id?: number;
  name: string;
  phone?: string;
  email?: string;
  role?: string;
  notes?: string;
  customerId?: number;
}

export interface Customer {
  id: number;
  customerName: string;
  phone?: string;
  email?: string;
  notes?: string;
  driveLink?: string;
  githubLink?: string;
  serverUrl?: string;
  databaseName?: string;
  status: CustomerStatus;
  statusDisplay: string;
  createdAt: string;
  updatedAt: string;
  contacts?: Contact[];
}

export interface CreateCustomer {
  customerName: string;
  phone?: string;
  email?: string;
  notes?: string;
  driveLink?: string;
  githubLink?: string;
  serverUrl?: string;
  databaseName?: string;
  status: CustomerStatus;
  contacts?: Contact[];
}

export interface UpdateCustomer {
  customerName: string;
  phone?: string;
  email?: string;
  notes?: string;
  driveLink?: string;
  githubLink?: string;
  serverUrl?: string;
  databaseName?: string;
  status: CustomerStatus;
  contacts?: Contact[];
}

export interface CustomerFilter {
  searchTerm?: string;
  status?: CustomerStatus;
}

const customerService = {
  getAll: async (): Promise<Customer[]> => {
    const response = await api.get<Customer[]>('/customer');
    return response.data;
  },

  getById: async (id: number): Promise<Customer> => {
    const response = await api.get<Customer>(`/customer/${id}`);
    return response.data;
  },

  search: async (filter: CustomerFilter): Promise<Customer[]> => {
    const response = await api.post<Customer[]>('/customer/search', filter);
    return response.data;
  },

  create: async (customer: CreateCustomer): Promise<Customer> => {
    const response = await api.post<Customer>('/customer', customer);
    return response.data;
  },

  update: async (id: number, customer: UpdateCustomer): Promise<Customer> => {
    const response = await api.put<Customer>(`/customer/${id}`, customer);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/customer/${id}`);
  }
};

export default customerService;