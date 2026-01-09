import api from '@/lib/api';
import type {
  Appointment,
  CreateAppointmentData,
  PaginatedResponse,
} from '@/types';

/**
 * Appointment Service
 * Handles all appointment-related API calls
 */
export const appointmentService = {
  /**
   * Get all appointments with pagination
   */
  async getAll(params?: {
    page?: number;
    limit?: number;
    status?: string;
    doctorId?: string;
    patientId?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<PaginatedResponse<Appointment>> {
    const response = await api.get<PaginatedResponse<Appointment>>('/api/appointments', {
      params,
    });
    return response.data;
  },

  /**
   * Get appointment by ID
   */
  async getById(id: string): Promise<Appointment> {
    const response = await api.get<Appointment>(`/api/appointments/${id}`);
    return response.data;
  },

  /**
   * Get my appointments (for doctor)
   */
  async getMyAppointments(params?: {
    page?: number;
    limit?: number;
    status?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<PaginatedResponse<Appointment>> {
    const response = await api.get<PaginatedResponse<Appointment>>('/api/appointments/my', {
      params,
    });
    return response.data;
  },

  /**
   * Get appointments by doctor ID
   */
  async getByDoctor(doctorId: string, params?: {
    page?: number;
    limit?: number;
    startDate?: string;
    endDate?: string;
  }): Promise<PaginatedResponse<Appointment>> {
    const response = await api.get<PaginatedResponse<Appointment>>(`/api/appointments/doctor/${doctorId}`, {
      params,
    });
    return response.data;
  },

  /**
   * Get today's stats
   */
  async getTodayStats(): Promise<{
    total: number;
    completed: number;
    upcoming: number;
    cancelled: number;
  }> {
    const response = await api.get('/api/appointments/stats/today');
    return response.data;
  },

  /**
   * Create new appointment
   */
  async create(data: CreateAppointmentData): Promise<Appointment> {
    const response = await api.post<Appointment>('/api/appointments', data);
    return response.data;
  },

  /**
   * Update appointment
   */
  async update(id: string, data: Partial<CreateAppointmentData> & { status?: string }): Promise<Appointment> {
    const response = await api.patch<Appointment>(`/api/appointments/${id}`, data);
    return response.data;
  },

  /**
   * Cancel appointment
   */
  async cancel(id: string): Promise<Appointment> {
    const response = await api.patch<Appointment>(`/api/appointments/${id}`, {
      status: 'cancelled',
    });
    return response.data;
  },

  /**
   * Delete appointment
   */
  async delete(id: string): Promise<void> {
    await api.delete(`/api/appointments/${id}`);
  },
};

export default appointmentService;
