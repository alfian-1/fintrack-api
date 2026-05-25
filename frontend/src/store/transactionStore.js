import { create } from 'zustand';
import apiClient from '../api/axios';

const useTransactionStore = create((set, get) => ({
  transactions: [],
  wallets: [],
  categories: [],
  summary: {
    totalIncome: 0,
    totalExpense: 0,
    netBalance: 0,
    totalTransactions: 0,
  },
  cashflow: [],
  categoryData: [],
  pagination: {
    total: 0,
    page: 1,
    limit: 20,
    totalPages: 1,
  },
  loading: false,
  error: null,

  fetchTransactions: async (filters = {}) => {
    set({ loading: true, error: null });
    try {
      const queryParams = new URLSearchParams(filters).toString();
      const response = await apiClient.get(`/transactions?${queryParams}`);
      const { transactions, meta } = response.data.data;
      set({ transactions, pagination: meta, loading: false });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to fetch transactions', loading: false });
    }
  },

  fetchWallets: async () => {
    try {
      const response = await apiClient.get('/wallets');
      set({ wallets: response.data.data });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to fetch wallets' });
    }
  },

  fetchCategories: async () => {
    try {
      const response = await apiClient.get('/categories');
      set({ categories: response.data.data });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to fetch categories' });
    }
  },

  fetchSummary: async () => {
    try {
      const response = await apiClient.get('/reports/summary');
      set({ summary: response.data.data });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to fetch summary' });
    }
  },

  fetchCashflow: async (year, month) => {
    try {
      const query = year && month ? `?year=${year}&month=${month}` : '';
      const response = await apiClient.get(`/reports/cashflow${query}`);
      set({ cashflow: response.data.data });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to fetch cashflow data' });
    }
  },

  fetchCategoryData: async (year, month) => {
    try {
      const query = year && month ? `?year=${year}&month=${month}` : '';
      const response = await apiClient.get(`/reports/by-category${query}`);
      set({ categoryData: response.data.data.categories });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to fetch category report data' });
    }
  },

  createTransaction: async (data) => {
    set({ loading: true });
    try {
      await apiClient.post('/transactions', data);
      set({ loading: false });
      // Refresh transactions and summary
      get().fetchTransactions();
      get().fetchWallets();
      get().fetchSummary();
      return true;
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to create transaction', loading: false });
      return false;
    }
  },

  updateTransaction: async (id, data) => {
    set({ loading: true });
    try {
      await apiClient.put(`/transactions/${id}`, data);
      set({ loading: false });
      get().fetchTransactions();
      get().fetchWallets();
      get().fetchSummary();
      return true;
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to update transaction', loading: false });
      return false;
    }
  },

  deleteTransaction: async (id) => {
    set({ loading: true });
    try {
      await apiClient.delete(`/transactions/${id}`);
      set({ loading: false });
      get().fetchTransactions();
      get().fetchWallets();
      get().fetchSummary();
      return true;
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to delete transaction', loading: false });
      return false;
    }
  },

  // Wallet Actions
  createWallet: async (data) => {
    try {
      await apiClient.post('/wallets', data);
      get().fetchWallets();
      return true;
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to create wallet' });
      return false;
    }
  },

  updateWallet: async (id, data) => {
    try {
      await apiClient.put(`/wallets/${id}`, data);
      get().fetchWallets();
      return true;
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to update wallet' });
      return false;
    }
  },

  deleteWallet: async (id) => {
    try {
      await apiClient.delete(`/wallets/${id}`);
      get().fetchWallets();
      return true;
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to delete wallet' });
      return false;
    }
  },

  // Category Actions
  createCategory: async (data) => {
    try {
      await apiClient.post('/categories', data);
      get().fetchCategories();
      return true;
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to create category' });
      return false;
    }
  },

  updateCategory: async (id, data) => {
    try {
      await apiClient.put(`/categories/${id}`, data);
      get().fetchCategories();
      return true;
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to update category' });
      return false;
    }
  },

  deleteCategory: async (id) => {
    try {
      await apiClient.delete(`/categories/${id}`);
      get().fetchCategories();
      return true;
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to delete category' });
      return false;
    }
  },
}));

export default useTransactionStore;
