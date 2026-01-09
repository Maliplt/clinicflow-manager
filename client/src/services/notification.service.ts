import api from '@/lib/api';
import type { Notification, PaginatedResponse } from '@/types';

/**
 * Notification Service
 * Handles all notification-related API calls
 */
export const notificationService = {
  /**
   * Get all notifications with pagination
   */
  async getAll(params?: {
    page?: number;
    limit?: number;
    unreadOnly?: boolean;
  }): Promise<PaginatedResponse<Notification> & { unreadCount: number }> {
    const response = await api.get<PaginatedResponse<Notification> & { unreadCount: number }>('/api/notifications', {
      params,
    });
    return response.data;
  },

  /**
   * Get unread notification count
   */
  async getUnreadCount(): Promise<number> {
    const response = await api.get<{ count: number }>('/api/notifications/unread-count');
    return response.data.count;
  },

  /**
   * Mark notification as read
   */
  async markAsRead(id: string): Promise<Notification> {
    const response = await api.patch<Notification>(`/api/notifications/${id}/read`);
    return response.data;
  },

  /**
   * Mark all notifications as read
   */
  async markAllAsRead(): Promise<void> {
    await api.post('/api/notifications/mark-all-read');
  },

  /**
   * Delete notification
   */
  async delete(id: string): Promise<void> {
    await api.delete(`/api/notifications/${id}`);
  },
};

export default notificationService;
