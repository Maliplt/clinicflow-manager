import api from '@/lib/api';
import type {
  Department,
  CreateDepartmentData,
  PaginatedResponse,
} from '@/types';

/**
 * Department Service
 * Handles all department-related API calls
 */
export const departmentService = {
  /**
   * Get all departments with pagination
   */
  async getAll(params?: {
    page?: number;
    limit?: number;
    category?: string;
    search?: string;
  }): Promise<PaginatedResponse<Department>> {
    const response = await api.get<PaginatedResponse<Department>>('/api/departments', {
      params,
    });
    return response.data;
  },

  /**
   * Get department tree (hierarchical)
   */
  async getTree(): Promise<Department[]> {
    const response = await api.get<Department[]>('/api/departments/tree');
    return response.data;
  },

  /**
   * Get departments by category
   */
  async getByCategory(category: string): Promise<Department[]> {
    const response = await api.get<Department[]>(`/api/departments/category/${category}`);
    return response.data;
  },

  /**
   * Get department by ID
   */
  async getById(id: string): Promise<Department> {
    const response = await api.get<Department>(`/api/departments/${id}`);
    return response.data;
  },

  /**
   * Get child departments
   */
  async getChildren(id: string): Promise<Department[]> {
    const response = await api.get<Department[]>(`/api/departments/${id}/children`);
    return response.data;
  },

  /**
   * Create new department
   */
  async create(data: CreateDepartmentData): Promise<Department> {
    const response = await api.post<Department>('/api/departments', data);
    return response.data;
  },

  /**
   * Seed default departments
   */
  async seedDefaults(): Promise<void> {
    await api.post('/api/departments/seed');
  },

  /**
   * Update department
   */
  async update(id: string, data: Partial<CreateDepartmentData>): Promise<Department> {
    const response = await api.patch<Department>(`/api/departments/${id}`, data);
    return response.data;
  },

  /**
   * Delete department
   */
  async delete(id: string): Promise<void> {
    await api.delete(`/api/departments/${id}`);
  },
};

export default departmentService;
