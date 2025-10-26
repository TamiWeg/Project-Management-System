import api from './api';

export enum EmployeeStatus {
  Active = 1,
  Inactive = 2
}

export enum PaymentType {
  Global = 1,
  Hourly = 2
}

export interface SalaryRecord {
  id: number;
  employeeId: number;
  employeeName: string;
  paymentType: PaymentType;
  amount: number;
  startDate: string;
  endDate?: string;
  comments?: string;
  isActive: boolean;
  createdAt: string;
  hourlyRate: number;
}

export interface Employee {
  id: number;
  employeeName: string;
  position?: string;
  email?: string;
  phone?: string;
  address?: string;
  startDate: string;
  status: EmployeeStatus;
  statusDisplay: string;
  createdAt: string;
  updatedAt: string;
  currentSalary?: SalaryRecord;
  currentHourlyWage?: number;
}

export interface CreateEmployee {
  employeeName: string;
  position?: string;
  email?: string;
  phone?: string;
  address?: string;
  startDate: string;
  status: EmployeeStatus;
  paymentType?: PaymentType;
  amount?: number;
  salaryComments?: string;
}

export interface UpdateEmployee {
  employeeName: string;
  position?: string;
  email?: string;
  phone?: string;
  address?: string;
  startDate: string;
  status: EmployeeStatus;
}

export interface CreateSalaryRecord {
  employeeId: number;
  paymentType: PaymentType;
  amount: number;
  startDate: string;
  comments?: string;
}

export interface EmployeeFilter {
  searchTerm?: string;
  status?: EmployeeStatus;
  paymentType?: PaymentType;
}

const employeeService = {
  getAll: async (): Promise<Employee[]> => {
    const response = await api.get<Employee[]>('/employee');
    return response.data;
  },

  getById: async (id: number): Promise<Employee> => {
    const response = await api.get<Employee>(`/employee/${id}`);
    return response.data;
  },

  search: async (filter: EmployeeFilter): Promise<Employee[]> => {
    const response = await api.post<Employee[]>('/employee/search', filter);
    return response.data;
  },

  create: async (employee: CreateEmployee): Promise<Employee> => {
    const response = await api.post<Employee>('/employee', employee);
    return response.data;
  },

  update: async (id: number, employee: UpdateEmployee): Promise<Employee> => {
    const response = await api.put<Employee>(`/employee/${id}`, employee);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/employee/${id}`);
  },

  getSalaryHistory: async (employeeId: number): Promise<SalaryRecord[]> => {
    const response = await api.get<SalaryRecord[]>(`/employee/${employeeId}/salary-history`);
    return response.data;
  },

  getCurrentSalary: async (employeeId: number): Promise<SalaryRecord> => {
    const response = await api.get<SalaryRecord>(`/employee/${employeeId}/current-salary`);
    return response.data;
  },

  createSalaryRecord: async (salaryRecord: CreateSalaryRecord): Promise<SalaryRecord> => {
    const response = await api.post<SalaryRecord>('/employee/salary', salaryRecord);
    return response.data;
  }
};

export default employeeService;