import { ChatMessageItem, ChatSession, ChatSessionSummary } from '../types';
import { api } from './api';

export const chatService = {
  async createSession(payload: { visitor_name?: string; visitor_email?: string } = {}): Promise<ChatSession> {
    const response = await api.post<ChatSession>('/chat/sessions/', payload);
    return response.data;
  },

  async getSession(sessionId: string): Promise<ChatSession> {
    const response = await api.get<ChatSession>(`/chat/sessions/${sessionId}/`);
    return response.data;
  },

  async sendMessage(
    sessionId: string,
    payload: { message: string; visitor_name?: string; visitor_email?: string },
  ): Promise<{ visitor_message: ChatMessageItem; ai_reply: ChatMessageItem }> {
    const response = await api.post<{
      visitor_message: ChatMessageItem;
      ai_reply: ChatMessageItem;
    }>(`/chat/sessions/${sessionId}/messages/`, payload);
    return response.data;
  },

  async listAdminSessions(): Promise<ChatSessionSummary[]> {
    const response = await api.get<ChatSessionSummary[]>('/chat/admin/sessions/');
    return response.data;
  },

  async getAdminSession(sessionId: string): Promise<ChatSession> {
    const response = await api.get<ChatSession>(`/chat/admin/sessions/${sessionId}/`);
    return response.data;
  },

  async sendAdminReply(sessionId: string, message: string): Promise<ChatMessageItem> {
    const response = await api.post<ChatMessageItem>(`/chat/admin/sessions/${sessionId}/reply/`, {
      message,
    });
    return response.data;
  },

  async updateAdminSession(
    sessionId: string,
    payload: { is_resolved?: boolean; has_unread_visitor_message?: boolean },
  ): Promise<ChatSession> {
    const response = await api.patch<ChatSession>(`/chat/admin/sessions/${sessionId}/`, payload);
    return response.data;
  },

  async deleteAdminSession(sessionId: string): Promise<void> {
    await api.delete(`/chat/admin/sessions/${sessionId}/`);
  },
};
