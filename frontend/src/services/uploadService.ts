import { ResumeDocument, UploadResponse } from '../types';
import { api } from './api';

export const uploadService = {
  async uploadImage(
    file: File,
    folder: 'projects' | 'services' | 'testimonials' | 'general' = 'general',
  ): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);

    const response = await api.post<UploadResponse>('/uploads/image/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  async uploadVideo(
    file: File,
    folder: 'projects' | 'services' | 'testimonials' | 'general' = 'projects',
  ): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);

    const response = await api.post<UploadResponse>('/uploads/video/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  async getResume(): Promise<ResumeDocument> {
    const response = await api.get<ResumeDocument>('/cv/');
    return response.data;
  },

  async uploadResume(file: File, title = 'Maharob Hossain CV'): Promise<ResumeDocument> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title);

    const response = await api.post<ResumeDocument>('/cv/upload/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  async removeResume(): Promise<void> {
    await api.delete('/cv/remove/');
  },

  getResumeDownloadUrl(): string {
    const base =
      import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || 'http://127.0.0.1:8000/api/v1';
    return `${base}/cv/download/`;
  },
};
