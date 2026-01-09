import api from '@/lib/api';
import type {
  Task,
  CreateTaskData,
  PaginatedResponse,
  TaskType,
  TaskStatus,
} from '@/types';

interface TimeEntry {
  startTime?: string;
  endTime?: string;
  note?: string;
}

interface TransferData {
  toDepartmentId: string;
  reason?: string;
  newAssigneeId?: string;
}

interface TaskStats {
  total: number;
  todo: number;
  inProgress: number;
  completed: number;
  cancelled: number;
  byType: { type: TaskType; count: number }[];
  avgDuration: number;
}

/**
 * Task Service
 * Handles all task-related API calls
 */
export const taskService = {
  /**
   * Get all tasks with pagination
   */
  async getAll(params?: {
    page?: number;
    limit?: number;
    status?: TaskStatus;
    type?: TaskType;
    priority?: string;
    department?: string;
    assignedTo?: string;
  }): Promise<PaginatedResponse<Task>> {
    const response = await api.get<PaginatedResponse<Task>>('/api/tasks', {
      params,
    });
    return response.data;
  },

  /**
   * Get task by ID
   */
  async getById(id: string): Promise<Task> {
    const response = await api.get<Task>(`/api/tasks/${id}`);
    return response.data;
  },

  /**
   * Get my tasks
   */
  async getMyTasks(params?: {
    page?: number;
    limit?: number;
    status?: TaskStatus;
    type?: TaskType;
    priority?: string;
  }): Promise<PaginatedResponse<Task>> {
    const response = await api.get<PaginatedResponse<Task>>('/api/tasks/my', {
      params,
    });
    return response.data;
  },

  /**
   * Get task statistics
   */
  async getStats(userId?: string): Promise<TaskStats> {
    const response = await api.get('/api/tasks/stats', {
      params: { userId },
    });
    return response.data;
  },

  /**
   * Get tasks by department
   */
  async getByDepartment(departmentId: string, params?: {
    page?: number;
    limit?: number;
    status?: TaskStatus;
    type?: TaskType;
  }): Promise<PaginatedResponse<Task>> {
    const response = await api.get<PaginatedResponse<Task>>(`/api/tasks/department/${departmentId}`, {
      params,
    });
    return response.data;
  },

  /**
   * Get tasks by patient
   */
  async getByPatient(patientId: string): Promise<Task[]> {
    const response = await api.get<Task[]>(`/api/tasks/patient/${patientId}`);
    return response.data;
  },

  /**
   * Create new task
   */
  async create(data: CreateTaskData): Promise<Task> {
    const response = await api.post<Task>('/api/tasks', data);
    return response.data;
  },

  /**
   * Update task
   */
  async update(id: string, data: Partial<CreateTaskData> & { status?: TaskStatus }): Promise<Task> {
    const response = await api.patch<Task>(`/api/tasks/${id}`, data);
    return response.data;
  },

  /**
   * Start task
   */
  async start(id: string): Promise<Task> {
    const response = await api.post<Task>(`/api/tasks/${id}/start`);
    return response.data;
  },

  /**
   * Complete task
   */
  async complete(id: string): Promise<Task> {
    const response = await api.post<Task>(`/api/tasks/${id}/complete`);
    return response.data;
  },

  /**
   * Cancel task
   */
  async cancel(id: string): Promise<Task> {
    const response = await api.post<Task>(`/api/tasks/${id}/cancel`);
    return response.data;
  },

  /**
   * Transfer task to another department
   */
  async transfer(id: string, data: TransferData): Promise<Task> {
    const response = await api.post<Task>(`/api/tasks/${id}/transfer`, data);
    return response.data;
  },

  /**
   * Add time entry
   */
  async addTimeEntry(id: string, data: TimeEntry): Promise<Task> {
    const response = await api.post<Task>(`/api/tasks/${id}/time-entry`, data);
    return response.data;
  },

  /**
   * End time entry
   */
  async endTimeEntry(id: string, entryIndex: number, endTime?: string): Promise<Task> {
    const response = await api.post<Task>(`/api/tasks/${id}/time-entry/${entryIndex}/end`, { endTime });
    return response.data;
  },

  /**
   * Delete task
   */
  async delete(id: string): Promise<void> {
    await api.delete(`/api/tasks/${id}`);
  },
};

export default taskService;
