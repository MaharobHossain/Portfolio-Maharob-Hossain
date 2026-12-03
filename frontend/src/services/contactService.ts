import { ContactMessage, ContactPayload, PaginatedResponse } from '../types';
import { api } from './api';

export const contactService = {
  async submit(payload: ContactPayload): Promise<{ id: number; created_at: string }> {
    const response = await api.post<{ id: number; created_at: string }>('/contact/', payload);
    return response.data;
  },

  async list(params: { page?: number; page_size?: number } = {}): Promise<PaginatedResponse<ContactMessage>> {
    const response = await api.get<PaginatedResponse<ContactMessage>>('/contact/', { params });
    return response.data;
  },

  async markRead(id: number, is_read: boolean): Promise<ContactMessage> {
    const response = await api.patch<ContactMessage>(`/contact/${id}/`, { is_read });
    return response.data;
  },

  async remove(id: number): Promise<void> {
    await api.delete(`/contact/${id}/`);
  },
};
