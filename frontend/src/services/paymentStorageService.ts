import type { Payment } from '../components/projects/PaymentTable';

const PAYMENT_STORAGE_KEY = 'project_payments';

interface StoredPayments {
  [projectId: number]: Payment[];
}

const paymentStorageService = {
  // Get payments for a specific project
  getPaymentsByProjectId: (projectId: number): Payment[] => {
    try {
      const storedData = localStorage.getItem(PAYMENT_STORAGE_KEY);
      if (!storedData) return [];
      
      const payments: StoredPayments = JSON.parse(storedData);
      return payments[projectId] || [];
    } catch (error) {
      console.error('Error loading payments from storage:', error);
      return [];
    }
  },

  // Save payments for a specific project
  savePayments: (projectId: number, payments: Payment[]): void => {
    try {
      const storedData = localStorage.getItem(PAYMENT_STORAGE_KEY);
      const allPayments: StoredPayments = storedData ? JSON.parse(storedData) : {};
      
      allPayments[projectId] = payments;
      localStorage.setItem(PAYMENT_STORAGE_KEY, JSON.stringify(allPayments));
    } catch (error) {
      console.error('Error saving payments to storage:', error);
    }
  },

  // Clear payments for a specific project
  clearPayments: (projectId: number): void => {
    try {
      const storedData = localStorage.getItem(PAYMENT_STORAGE_KEY);
      if (!storedData) return;
      
      const payments: StoredPayments = JSON.parse(storedData);
      delete payments[projectId];
      localStorage.setItem(PAYMENT_STORAGE_KEY, JSON.stringify(payments));
    } catch (error) {
      console.error('Error clearing payments from storage:', error);
    }
  },

  // Check if project has configured payments
  hasPayments: (projectId: number): boolean => {
    const payments = paymentStorageService.getPaymentsByProjectId(projectId);
    return payments.length > 0;
  }
};

export default paymentStorageService;