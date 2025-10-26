import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import employeeService from '../services/employeeService';
import type { Employee, CreateEmployee, UpdateEmployee, EmployeeFilter, CreateSalaryRecord, SalaryRecord } from '../services/employeeService';

interface EmployeeContextType {
  employees: Employee[];
  loading: boolean;
  error: string | null;
  selectedEmployee: Employee | null;
  fetchEmployees: () => Promise<void>;
  searchEmployees: (filter: EmployeeFilter) => Promise<void>;
  createEmployee: (employee: CreateEmployee) => Promise<void>;
  updateEmployee: (id: number, employee: UpdateEmployee) => Promise<void>;
  deleteEmployee: (id: number) => Promise<void>;
  selectEmployee: (employee: Employee | null) => void;
  clearError: () => void;
  getSalaryHistory: (employeeId: number) => Promise<SalaryRecord[]>;
  createSalaryRecord: (salaryRecord: CreateSalaryRecord) => Promise<void>;
}

const EmployeeContext = createContext<EmployeeContextType | undefined>(undefined);

export const useEmployeeContext = () => {
  const context = useContext(EmployeeContext);
  if (!context) {
    throw new Error('useEmployeeContext must be used within an EmployeeProvider');
  }
  return context;
};

interface EmployeeProviderProps {
  children: ReactNode;
}

export const EmployeeProvider: React.FC<EmployeeProviderProps> = ({ children }) => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await employeeService.getAll();
      setEmployees(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch employees');
    } finally {
      setLoading(false);
    }
  }, []);

  const searchEmployees = useCallback(async (filter: EmployeeFilter) => {
    setLoading(true);
    setError(null);
    try {
      const data = await employeeService.search(filter);
      setEmployees(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to search employees');
    } finally {
      setLoading(false);
    }
  }, []);

  const createEmployee = useCallback(async (employee: CreateEmployee) => {
    setLoading(true);
    setError(null);
    try {
      const newEmployee = await employeeService.create(employee);
      setEmployees(prev => [newEmployee, ...prev]);
      setSelectedEmployee(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create employee');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateEmployee = useCallback(async (id: number, employee: UpdateEmployee) => {
    setLoading(true);
    setError(null);
    try {
      const updatedEmployee = await employeeService.update(id, employee);
      setEmployees(prev => prev.map(e => e.id === id ? updatedEmployee : e));
      setSelectedEmployee(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update employee');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteEmployee = useCallback(async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      await employeeService.delete(id);
      setEmployees(prev => prev.filter(e => e.id !== id));
      if (selectedEmployee?.id === id) {
        setSelectedEmployee(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete employee');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [selectedEmployee]);

  const selectEmployee = useCallback((employee: Employee | null) => {
    setSelectedEmployee(employee);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const getSalaryHistory = useCallback(async (employeeId: number): Promise<SalaryRecord[]> => {
    try {
      return await employeeService.getSalaryHistory(employeeId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch salary history');
      throw err;
    }
  }, []);

  const createSalaryRecord = useCallback(async (salaryRecord: CreateSalaryRecord) => {
    setLoading(true);
    setError(null);
    try {
      await employeeService.createSalaryRecord(salaryRecord);
      // Refresh the employees list to get updated salary information
      await fetchEmployees();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create salary record');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchEmployees]);

  return (
    <EmployeeContext.Provider 
      value={{ 
        employees, 
        loading, 
        error, 
        selectedEmployee,
        fetchEmployees, 
        searchEmployees,
        createEmployee, 
        updateEmployee, 
        deleteEmployee,
        selectEmployee,
        clearError,
        getSalaryHistory,
        createSalaryRecord
      }}
    >
      {children}
    </EmployeeContext.Provider>
  );
};