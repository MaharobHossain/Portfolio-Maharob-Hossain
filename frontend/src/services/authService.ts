import { AdminUser, DashboardStats } from '../types';
import { api, ensureCsrfToken, setCsrfToken } from './api';

interface AuthResponse {
  user: AdminUser;
  csrfToken?: string;
}

export const authService = {
  async login(email: string, password: string): Promise<AdminUser> {
    await ensureCsrfToken();
    const response = await api.post<AuthResponse>('/auth/login/', { email, password });
    setCsrfToken(response.data.csrfToken);
    return response.data.user;
  },

  async logout(): Promise<void> {
    await ensureCsrfToken();
    await api.post('/auth/logout/', {});
  },

  async getCurrentUser(): Promise<AdminUser> {
    const response = await api.get<AuthResponse>('/auth/me/');
    setCsrfToken(response.data.csrfToken);
    return response.data.user;
  },

  async getDashboardStats(): Promise<DashboardStats> {
    const response = await api.get<DashboardStats>('/admin/stats/');
    return response.data;
  },
};
