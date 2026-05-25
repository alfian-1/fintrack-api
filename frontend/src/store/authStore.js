import { create } from 'zustand';
import apiClient from '../api/axios';

const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: !!localStorage.getItem('accessToken'),
  loading: false,
  error: null,

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const response = await apiClient.post('/auth/login', { email, password });
      const { accessToken, refreshToken, user } = response.data.data;

      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);

      set({ user, isAuthenticated: true, loading: false });
      return true;
    } catch (err) {
      set({
        error: err.response?.data?.message || 'Login failed. Please check your credentials.',
        loading: false,
      });
      return false;
    }
  },

  register: async (name, email, password) => {
    set({ loading: true, error: null });
    try {
      await apiClient.post('/auth/register', { name, email, password });
      set({ loading: false });
      return true;
    } catch (err) {
      set({
        error: err.response?.data?.message || 'Registration failed.',
        loading: false,
      });
      return false;
    }
  },

  logout: async () => {
    const refreshToken = localStorage.getItem('refreshToken');
    try {
      if (refreshToken) {
        await apiClient.post('/auth/logout', { refreshToken });
      }
    } catch (err) {
      console.error('Logout request failed:', err);
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      set({ user: null, isAuthenticated: false });
    }
  },

  getProfile: async () => {
    set({ loading: true });
    try {
      const response = await apiClient.get('/auth/me');
      set({ user: response.data.data, isAuthenticated: true, loading: false });
      return response.data.data;
    } catch (err) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      set({ user: null, isAuthenticated: false, loading: false });
      return null;
    }
  },

  clearError: () => set({ error: null }),
}));

export default useAuthStore;
