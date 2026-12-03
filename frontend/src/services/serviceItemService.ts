import { PaginatedResponse, ServiceItem, ServicePayload } from '../types';
import { api } from './api';

export const serviceItemService = {
  async list(params: { all?: boolean; search?: string; page_size?: number } = {}): Promise<PaginatedResponse<ServiceItem>> {
    const query: Record<string, string | number> = {};
    if (params.all) query.all = 'true';
    if (params.search) query.search = params.search;
    if (params.page_size) query.page_size = params.page_size;

    const response = await api.get<PaginatedResponse<ServiceItem>>('/services/', { params: query });
    return response.data;
  },

  async create(payload: ServicePayload): Promise<ServiceItem> {
    const response = await api.post<ServiceItem>('/services/', payload);
    return response.data;
  },

  async update(id: number, payload: ServicePayload): Promise<ServiceItem> {
    const response = await api.put<ServiceItem>(`/services/${id}/`, payload);
    return response.data;
  },

  async remove(id: number): Promise<void> {
    await api.delete(`/services/${id}/`);
  },
};
