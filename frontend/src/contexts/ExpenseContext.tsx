import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import expenseService, {
  type Expense,
  type CreateExpense,
  type UpdateExpense,
  type ExpenseFilter,
  type ExpenseSummary,
  type AutomaticExpense,
  type ExpenseAttachment
} from '../services/expenseService';

interface ExpenseContextType {
  expenses: Expense[];
  loading: boolean;
  error: string | null;
  selectedExpense: Expense | null;
  searchSuggestions: string[];
  searchHistory: string[];

  fetchExpenses: () => Promise<void>;
  searchExpenses: (filter: ExpenseFilter) => Promise<void>;
  smartSearch: (searchTerm: string) => Promise<void>;
  getSearchSuggestions: (term: string) => Promise<void>;
  createExpense: (expense: CreateExpense) => Promise<void>;
  updateExpense: (id: number, expense: UpdateExpense) => Promise<void>;
  deleteExpense: (id: number) => Promise<void>;
  selectExpense: (expense: Expense | null) => void;
  getMonthlySummary: (year: number, month: number) => Promise<ExpenseSummary>;
  getAnnualSummary: (year: number) => Promise<ExpenseSummary>;
  getAutomaticExpenses: (year: number, month: number) => Promise<AutomaticExpense[]>;
  uploadAttachment: (expenseId: number, file: File) => Promise<ExpenseAttachment>;
  deleteAttachment: (attachmentId: number) => Promise<void>;
  clearError: () => void;
  addToSearchHistory: (term: string) => void;
  clearSearchHistory: () => void;
}

const ExpenseContext = createContext<ExpenseContextType | undefined>(undefined);

export const useExpenseContext = () => {
  const context = useContext(ExpenseContext);
  if (!context) {
    throw new Error('useExpenseContext must be used within an ExpenseProvider');
  }
  return context;
};

interface ExpenseProviderProps {
  children: ReactNode;
}

export const ExpenseProvider: React.FC<ExpenseProviderProps> = ({ children }) => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
  const [searchSuggestions, setSearchSuggestions] = useState<string[]>([]);
  const [searchHistory, setSearchHistory] = useState<string[]>(() => {
    const saved = localStorage.getItem('expenseSearchHistory');
    return saved ? JSON.parse(saved) : [];
  });

  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await expenseService.getAll();
      setExpenses(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'שגיאה בטעינת ההוצאות');
      console.error('Error fetching expenses:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const searchExpenses = useCallback(async (filter: ExpenseFilter) => {
    setLoading(true);
    setError(null);
    try {
      const data = await expenseService.search(filter);
      setExpenses(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'שגיאה בחיפוש הוצאות');
      console.error('Error searching expenses:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const smartSearch = useCallback(async (searchTerm: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await expenseService.smartSearch(searchTerm);
      setExpenses(data);
      addToSearchHistory(searchTerm);
    } catch (err: any) {
      setError(err.response?.data?.message || 'שגיאה בחיפוש חכם');
      console.error('Error in smart search:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const getSearchSuggestions = useCallback(async (term: string) => {
    if (!term || term.length < 2) {
      setSearchSuggestions([]);
      return;
    }

    try {
      const suggestions = await expenseService.getSearchSuggestions(term);
      setSearchSuggestions(suggestions);
    } catch (err) {
      console.error('Error fetching search suggestions:', err);
      setSearchSuggestions([]);
    }
  }, []);

  const createExpense = useCallback(async (expense: CreateExpense) => {
    setLoading(true);
    setError(null);
    try {
      const newExpense = await expenseService.create(expense);
      setExpenses(prev => [newExpense, ...prev]);
    } catch (err: any) {
      setError(err.response?.data?.message || 'שגיאה ביצירת הוצאה');
      console.error('Error creating expense:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateExpense = useCallback(async (id: number, expense: UpdateExpense) => {
    setLoading(true);
    setError(null);
    try {
      const updatedExpense = await expenseService.update(id, expense);
      setExpenses(prev => prev.map(e => e.id === id ? updatedExpense : e));
      if (selectedExpense?.id === id) {
        setSelectedExpense(updatedExpense);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'שגיאה בעדכון הוצאה');
      console.error('Error updating expense:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [selectedExpense]);

  const deleteExpense = useCallback(async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      await expenseService.delete(id);
      setExpenses(prev => prev.filter(e => e.id !== id));
      if (selectedExpense?.id === id) {
        setSelectedExpense(null);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'שגיאה במחיקת הוצאה');
      console.error('Error deleting expense:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [selectedExpense]);

  const getMonthlySummary = useCallback(async (year: number, month: number): Promise<ExpenseSummary> => {
    try {
      return await expenseService.getMonthlySummary(year, month);
    } catch (err: any) {
      setError(err.response?.data?.message || 'שגיאה בטעינת סיכום חודשי');
      console.error('Error fetching monthly summary:', err);
      throw err;
    }
  }, []);

  const getAnnualSummary = useCallback(async (year: number): Promise<ExpenseSummary> => {
    try {
      return await expenseService.getAnnualSummary(year);
    } catch (err: any) {
      setError(err.response?.data?.message || 'שגיאה בטעינת סיכום שנתי');
      console.error('Error fetching annual summary:', err);
      throw err;
    }
  }, []);

  const getAutomaticExpenses = useCallback(async (year: number, month: number): Promise<AutomaticExpense[]> => {
    try {
      return await expenseService.getAutomaticExpenses(year, month);
    } catch (err: any) {
      setError(err.response?.data?.message || 'שגיאה בטעינת הוצאות אוטומטיות');
      console.error('Error fetching automatic expenses:', err);
      throw err;
    }
  }, []);

  const uploadAttachment = useCallback(async (expenseId: number, file: File): Promise<ExpenseAttachment> => {
    try {
      const attachment = await expenseService.uploadAttachment(expenseId, file);

      // Update the expense in the list with the new attachment
      setExpenses(prev => prev.map(e => {
        if (e.id === expenseId) {
          return {
            ...e,
            attachments: [...e.attachments, attachment]
          };
        }
        return e;
      }));

      // Update selected expense if it's the same
      if (selectedExpense?.id === expenseId) {
        setSelectedExpense(prev => prev ? {
          ...prev,
          attachments: [...prev.attachments, attachment]
        } : null);
      }

      return attachment;
    } catch (err: any) {
      setError(err.response?.data?.message || 'שגיאה בהעלאת קובץ');
      console.error('Error uploading attachment:', err);
      throw err;
    }
  }, [selectedExpense]);

  const deleteAttachment = useCallback(async (attachmentId: number) => {
    try {
      await expenseService.deleteAttachment(attachmentId);

      // Update expenses to remove the attachment
      setExpenses(prev => prev.map(e => ({
        ...e,
        attachments: e.attachments.filter(a => a.id !== attachmentId)
      })));

      // Update selected expense if necessary
      if (selectedExpense) {
        setSelectedExpense(prev => prev ? {
          ...prev,
          attachments: prev.attachments.filter(a => a.id !== attachmentId)
        } : null);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'שגיאה במחיקת קובץ');
      console.error('Error deleting attachment:', err);
      throw err;
    }
  }, [selectedExpense]);

  const selectExpense = useCallback((expense: Expense | null) => {
    setSelectedExpense(expense);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const addToSearchHistory = useCallback((term: string) => {
    setSearchHistory(prev => {
      const updated = [term, ...prev.filter(t => t !== term)].slice(0, 10);
      localStorage.setItem('expenseSearchHistory', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const clearSearchHistory = useCallback(() => {
    setSearchHistory([]);
    localStorage.removeItem('expenseSearchHistory');
  }, []);

  const value: ExpenseContextType = {
    expenses,
    loading,
    error,
    selectedExpense,
    searchSuggestions,
    searchHistory,
    fetchExpenses,
    searchExpenses,
    smartSearch,
    getSearchSuggestions,
    createExpense,
    updateExpense,
    deleteExpense,
    selectExpense,
    getMonthlySummary,
    getAnnualSummary,
    getAutomaticExpenses,
    uploadAttachment,
    deleteAttachment,
    clearError,
    addToSearchHistory,
    clearSearchHistory
  };

  return <ExpenseContext.Provider value={value}>{children}</ExpenseContext.Provider>;
};