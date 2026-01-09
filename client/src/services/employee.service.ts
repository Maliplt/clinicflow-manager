import api from '@/lib/api';
import type {
  Employee,
  CreateEmployeeData,
  PaginatedResponse,
} from '@/types';

/**
 * Employee Service
 * Handles all employee-related API calls
 */
export const employeeService = {
  /**
   * Get all employees with pagination
   */
  async getAll(params?: {
    page?: number;
    limit?: number;
    departmentId?: string;
    position?: string;
    status?: string;
    search?: string;
  }): Promise<PaginatedResponse<Employee>> {
    const response = await api.get<PaginatedResponse<Employee>>('/api/employees', {
      params,
    });
    return response.data;
  },

  /**
   * Get employee statistics
   */
  async getStats(): Promise<{
    total: number;
    active: number;
    onLeave: number;
    terminated: number;
    byDepartment: { departmentName: string; departmentCode: string; count: number }[];
    byPosition: { _id: string; count: number }[];
  }> {
    const response = await api.get('/api/employees/stats');
    return response.data;
  },

  /**
   * Get employees by department
   */
  async getByDepartment(departmentId: string): Promise<Employee[]> {
    const response = await api.get<Employee[]>(`/api/employees/department/${departmentId}`);
    return response.data;
  },

  /**
   * Get employees by position
   */
  async getByPosition(position: string): Promise<Employee[]> {
    const response = await api.get<Employee[]>(`/api/employees/position/${position}`);
    return response.data;
  },

  /**
   * Get employees by manager
   */
  async getByManager(managerId: string): Promise<Employee[]> {
    const response = await api.get<Employee[]>(`/api/employees/manager/${managerId}`);
    return response.data;
  },

  /**
   * Get employee by ID
   */
  async getById(id: string): Promise<Employee> {
    const response = await api.get<Employee>(`/api/employees/${id}`);
    return response.data;
  },

  /**
   * Get employee by employee number
   */
  async getByNumber(employeeNumber: string): Promise<Employee> {
    const response = await api.get<Employee>(`/api/employees/number/${employeeNumber}`);
    return response.data;
  },

  /**
   * Create new employee
   */
  async create(data: CreateEmployeeData): Promise<Employee> {
    const response = await api.post<Employee>('/api/employees', data);
    return response.data;
  },

  /**
   * Update employee
   */
  async update(id: string, data: Partial<CreateEmployeeData>): Promise<Employee> {
    const response = await api.patch<Employee>(`/api/employees/${id}`, data);
    return response.data;
  },

  /**
   * Terminate employee
   */
  async terminate(id: string): Promise<Employee> {
    const response = await api.delete<Employee>(`/api/employees/${id}`);
    return response.data;
  },
};

export default employeeService;
