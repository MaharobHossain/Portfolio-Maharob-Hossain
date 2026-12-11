import { PaginatedResponse, Project, ProjectPayload } from '../types';
import { api } from './api';

export interface ProjectQueryParams {
  all?: boolean;
  featured?: boolean;
  show_on_home?: boolean;
  search?: string;
  page?: number;
  page_size?: number;
}

export const projectService = {
  async list(params: ProjectQueryParams = {}): Promise<PaginatedResponse<Project>> {
    const query: Record<string, string | number> = {};
    if (params.all) query.all = 'true';
    if (params.featured) query.featured = 'true';
    if (params.show_on_home) query.show_on_home = 'true';
    if (params.search) query.search = params.search;
    if (params.page) query.page = params.page;
    if (params.page_size) query.page_size = params.page_size;

    const response = await api.get<PaginatedResponse<Project>>('/projects/', { params: query });
    return response.data;
  },

  async getBySlugOrId(slugOrId: string | number): Promise<Project> {
    const response = await api.get<Project>(`/projects/${slugOrId}/`);
    return response.data;
  },

  async create(payload: ProjectPayload): Promise<Project> {
    const response = await api.post<Project>('/projects/', payload);
    return response.data;
  },

  async update(id: number, payload: ProjectPayload): Promise<Project> {
    const response = await api.put<Project>(`/projects/${id}/`, payload);
    return response.data;
  },

  async remove(id: number): Promise<void> {
    await api.delete(`/projects/${id}/`);
  },
};
