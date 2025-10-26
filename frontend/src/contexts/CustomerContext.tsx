import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import customerService from '../services/customerService';
import type { Customer, CreateCustomer, UpdateCustomer, CustomerFilter } from '../services/customerService';
import { CustomerStatus } from '../services/customerService';

interface CustomerContextType {
  customers: Customer[];
  loading: boolean;
  error: string | null;
  selectedCustomer: Customer | null;
  fetchCustomers: () => Promise<void>;
  searchCustomers: (filter: CustomerFilter) => Promise<void>;
  createCustomer: (customer: CreateCustomer) => Promise<void>;
  updateCustomer: (id: number, customer: UpdateCustomer) => Promise<void>;
  deleteCustomer: (id: number) => Promise<void>;
  selectCustomer: (customer: Customer | null) => void;
  clearError: () => void;
}

const CustomerContext = createContext<CustomerContextType | undefined>(undefined);

export const useCustomerContext = () => {
  const context = useContext(CustomerContext);
  if (!context) {
    throw new Error('useCustomerContext must be used within a CustomerProvider');
  }
  return context;
};

interface CustomerProviderProps {
  children: ReactNode;
}

export const CustomerProvider: React.FC<CustomerProviderProps> = ({ children }) => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await customerService.getAll();
      setCustomers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch customers');
    } finally {
      setLoading(false);
    }
  }, []);

  const searchCustomers = useCallback(async (filter: CustomerFilter) => {
    setLoading(true);
    setError(null);
    try {
      const data = await customerService.search(filter);
      setCustomers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to search customers');
    } finally {
      setLoading(false);
    }
  }, []);

  const createCustomer = useCallback(async (customer: CreateCustomer) => {
    setLoading(true);
    setError(null);
    try {
      const newCustomer = await customerService.create(customer);
      setCustomers(prev => [newCustomer, ...prev]);
      setSelectedCustomer(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create customer');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateCustomer = useCallback(async (id: number, customer: UpdateCustomer) => {
    setLoading(true);
    setError(null);
    try {
      const updatedCustomer = await customerService.update(id, customer);
      setCustomers(prev => prev.map(c => c.id === id ? updatedCustomer : c));
      setSelectedCustomer(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update customer');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteCustomer = useCallback(async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      await customerService.delete(id);
      setCustomers(prev => prev.filter(c => c.id !== id));
      if (selectedCustomer?.id === id) {
        setSelectedCustomer(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete customer');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [selectedCustomer]);

  const selectCustomer = useCallback((customer: Customer | null) => {
    setSelectedCustomer(customer);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return (
    <CustomerContext.Provider 
      value={{ 
        customers, 
        loading, 
        error, 
        selectedCustomer,
        fetchCustomers, 
        searchCustomers,
        createCustomer, 
        updateCustomer, 
        deleteCustomer,
        selectCustomer,
        clearError
      }}
    >
      {children}
    </CustomerContext.Provider>
  );
};