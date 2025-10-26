import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import billingTypeDefinitionService, {
  type BillingTypeDefinition,
  type CreateBillingTypeDefinitionDto,
  type UpdateBillingTypeDefinitionDto,
  type BillingTypeDefinitionFilter
} from '../services/billingTypeDefinitionService';

interface BillingTypeDefinitionContextType {
  billingTypes: BillingTypeDefinition[];
  loading: boolean;
  error: string | null;
  searchTerm: string;
  filterActive: boolean | undefined;
  selectedBillingType: BillingTypeDefinition | null;
  fetchBillingTypes: () => Promise<void>;
  fetchActiveBillingTypes: () => Promise<void>;
  searchBillingTypes: (filter: BillingTypeDefinitionFilter) => Promise<void>;
  createBillingType: (dto: CreateBillingTypeDefinitionDto) => Promise<void>;
  updateBillingType: (id: number, dto: UpdateBillingTypeDefinitionDto) => Promise<void>;
  deleteBillingType: (id: number) => Promise<void>;
  selectBillingType: (billingType: BillingTypeDefinition | null) => void;
  setSearchTerm: (term: string) => void;
  setFilterActive: (active: boolean | undefined) => void;
  clearError: () => void;
}

const BillingTypeDefinitionContext = createContext<BillingTypeDefinitionContextType | undefined>(undefined);

export const useBillingTypeDefinitionContext = () => {
  const context = useContext(BillingTypeDefinitionContext);
  if (!context) {
    throw new Error('useBillingTypeDefinitionContext must be used within a BillingTypeDefinitionProvider');
  }
  return context;
};

interface BillingTypeDefinitionProviderProps {
  children: ReactNode;
}

export const BillingTypeDefinitionProvider: React.FC<BillingTypeDefinitionProviderProps> = ({ children }) => {
  const [billingTypes, setBillingTypes] = useState<BillingTypeDefinition[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterActive, setFilterActive] = useState<boolean | undefined>(undefined);
  const [selectedBillingType, setSelectedBillingType] = useState<BillingTypeDefinition | null>(null);

  const fetchBillingTypes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await billingTypeDefinitionService.getAll();
      setBillingTypes(data);
    } catch (err) {
      setError('Failed to fetch billing types');
      console.error('Error fetching billing types:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchActiveBillingTypes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await billingTypeDefinitionService.getActive();
      setBillingTypes(data);
    } catch (err) {
      setError('Failed to fetch active billing types');
      console.error('Error fetching active billing types:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const searchBillingTypes = useCallback(async (filter: BillingTypeDefinitionFilter) => {
    setLoading(true);
    setError(null);
    try {
      const data = await billingTypeDefinitionService.search(filter);
      setBillingTypes(data);
    } catch (err) {
      setError('Failed to search billing types');
      console.error('Error searching billing types:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const createBillingType = useCallback(async (dto: CreateBillingTypeDefinitionDto) => {
    setLoading(true);
    setError(null);
    try {
      await billingTypeDefinitionService.create(dto);
      await fetchBillingTypes();
    } catch (err: any) {
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to create billing type');
      }
      console.error('Error creating billing type:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchBillingTypes]);

  const updateBillingType = useCallback(async (id: number, dto: UpdateBillingTypeDefinitionDto) => {
    setLoading(true);
    setError(null);
    try {
      await billingTypeDefinitionService.update(id, dto);
      await fetchBillingTypes();
    } catch (err: any) {
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to update billing type');
      }
      console.error('Error updating billing type:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchBillingTypes]);

  const deleteBillingType = useCallback(async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      await billingTypeDefinitionService.delete(id);
      await fetchBillingTypes();
    } catch (err) {
      setError('Failed to delete billing type');
      console.error('Error deleting billing type:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchBillingTypes]);

  const selectBillingType = useCallback((billingType: BillingTypeDefinition | null) => {
    setSelectedBillingType(billingType);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const value: BillingTypeDefinitionContextType = {
    billingTypes,
    loading,
    error,
    searchTerm,
    filterActive,
    selectedBillingType,
    fetchBillingTypes,
    fetchActiveBillingTypes,
    searchBillingTypes,
    createBillingType,
    updateBillingType,
    deleteBillingType,
    selectBillingType,
    setSearchTerm,
    setFilterActive,
    clearError,
  };

  return (
    <BillingTypeDefinitionContext.Provider value={value}>
      {children}
    </BillingTypeDefinitionContext.Provider>
  );
};

export default BillingTypeDefinitionContext;