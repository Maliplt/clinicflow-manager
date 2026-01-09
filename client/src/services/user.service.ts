import api from '@/lib/api';
import type { User, PaginatedResponse } from '@/types';

/**
 * User Service
 * Handles all user-related API calls
 */
export const userService = {
  /**
   * Get all users with pagination
   */
  async getAll(params?: {
    page?: number;
    limit?: number;
    role?: string;
    departmentId?: string;
  }): Promise<PaginatedResponse<User>> {
    const response = await api.get<PaginatedResponse<User>>('/api/users', {
      params,
    });
    return response.data;
  },

  /**
   * Get user by ID
   */
  async getById(id: string): Promise<User> {
    const response = await api.get<User>(`/api/users/${id}`);
    return response.data;
  },

  /**
   * Get all doctors
   */
  async getDoctors(): Promise<User[]> {
    const response = await api.get<PaginatedResponse<User>>('/api/users', {
      params: { role: 'doctor', limit: 100 },
    });
    return response.data.items;
  },

  /**
   * Create new user (admin only)
   */
  async create(data: {
    email: string;
    password: string;
    fullName: string;
    role?: string;
  }): Promise<User> {
    const response = await api.post<User>('/api/users', data);
    return response.data;
  },

  /**
   * Update user
   */
  async update(id: string, data: Partial<{
    fullName: string;
    email: string;
    password: string;
    phone: string;
    role: string;
    departmentId: string | null;
    isActive: boolean;
  }>): Promise<User> {
    const response = await api.patch<User>(`/api/users/${id}`, data);
    return response.data;
  },

  /**
   * Delete user (admin only)
   */
  async delete(id: string): Promise<void> {
    await api.delete(`/api/users/${id}`);
  },

  /**
   * Update password
   */
  async updatePassword(id: string, data: {
    currentPassword: string;
    newPassword: string;
  }): Promise<void> {
    await api.patch(`/api/users/${id}/password`, data);
  },
};

export default userService;
