import api from '@/lib/api';
import type {
  Patient,
  CreatePatientData,
  PaginatedResponse,
  PatientStatus,
} from '@/types';

/**
 * Patient Service
 * Handles all patient-related API calls
 */
export const patientService = {
  /**
   * Get all patients with pagination
   */
  async getAll(params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: PatientStatus | string;
  }): Promise<PaginatedResponse<Patient>> {
    const response = await api.get<PaginatedResponse<Patient>>('/api/patients', {
      params,
    });
    return response.data;
  },

  /**
   * Get patient by ID
   */
  async getById(id: string): Promise<Patient> {
    const response = await api.get<Patient>(`/api/patients/${id}`);
    return response.data;
  },

  /**
   * Create new patient
   */
  async create(data: CreatePatientData): Promise<Patient> {
    const response = await api.post<Patient>('/api/patients', data);
    return response.data;
  },

  /**
   * Update patient
   */
  async update(id: string, data: Partial<CreatePatientData>): Promise<Patient> {
    const response = await api.patch<Patient>(`/api/patients/${id}`, data);
    return response.data;
  },

  /**
   * Delete patient
   */
  async delete(id: string): Promise<void> {
    await api.delete(`/api/patients/${id}`);
  },

  /**
   * Search patients
   */
  async search(query: string): Promise<Patient[]> {
    const response = await api.get<PaginatedResponse<Patient>>('/api/patients', {
      params: { search: query, limit: 20 },
    });
    return response.data.items;
  },
};

export default patientService;
