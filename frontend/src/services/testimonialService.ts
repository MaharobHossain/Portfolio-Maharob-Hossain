import { PaginatedResponse, Testimonial, TestimonialPayload } from '../types';
import { api } from './api';

export const testimonialService = {
  async list(params: { all?: boolean; page_size?: number } = {}): Promise<PaginatedResponse<Testimonial>> {
    const query: Record<string, string | number> = {};
    if (params.all) query.all = 'true';
    if (params.page_size) query.page_size = params.page_size;

    const response = await api.get<PaginatedResponse<Testimonial>>('/testimonials/', { params: query });
    return response.data;
  },

  async create(payload: TestimonialPayload): Promise<Testimonial> {
    const response = await api.post<Testimonial>('/testimonials/', payload);
    return response.data;
  },

  async update(id: number, payload: TestimonialPayload): Promise<Testimonial> {
    const response = await api.put<Testimonial>(`/testimonials/${id}/`, payload);
    return response.data;
  },

  async remove(id: number): Promise<void> {
    await api.delete(`/testimonials/${id}/`);
  },
};
