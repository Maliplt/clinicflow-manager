import api from '@/lib/api';
import { Workflow, PatientWorkflow, CreateWorkflowData, CreatePatientWorkflowData } from '@/types';

interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface QueryParams {
  page?: number;
  limit?: number;
  isActive?: boolean;
  status?: string;
  patientId?: string;
  departmentId?: string;
}

export const workflowService = {
  // =============================================
  // Workflow Templates
  // =============================================

  async getAll(params: QueryParams = {}): Promise<PaginatedResponse<Workflow>> {
    const response = await api.get('/workflows', { params });
    return response.data;
  },

  async getById(id: string): Promise<Workflow> {
    const response = await api.get(`/workflows/${id}`);
    return response.data;
  },

  async getDefault(): Promise<Workflow | null> {
    const response = await api.get('/workflows/default');
    return response.data;
  },

  async create(data: CreateWorkflowData): Promise<Workflow> {
    const response = await api.post('/workflows', data);
    return response.data;
  },

  async update(id: string, data: Partial<CreateWorkflowData>): Promise<Workflow> {
    const response = await api.put(`/workflows/${id}`, data);
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/workflows/${id}`);
  },

  async seedDefaults(): Promise<{ created: number; existing: number }> {
    const response = await api.post('/workflows/seed');
    return response.data;
  },

  async getStats(): Promise<{
    totalActive: number;
    totalCompleted: number;
    averageDuration: number;
    byStatus: Record<string, number>;
  }> {
    const response = await api.get('/workflows/stats');
    return response.data;
  },

  // =============================================
  // Patient Workflows
  // =============================================

  async startPatientWorkflow(data: CreatePatientWorkflowData): Promise<PatientWorkflow> {
    const response = await api.post('/workflows/patient', data);
    return response.data;
  },

  async getPatientWorkflows(params: QueryParams = {}): Promise<PaginatedResponse<PatientWorkflow>> {
    const response = await api.get('/workflows/patient/list', { params });
    return response.data;
  },

  async getPatientWorkflowById(id: string): Promise<PatientWorkflow> {
    const response = await api.get(`/workflows/patient/${id}`);
    return response.data;
  },

  async getMyAssignedWorkflows(params: QueryParams = {}): Promise<PaginatedResponse<PatientWorkflow>> {
    const response = await api.get('/workflows/patient/my-assigned', { params });
    return response.data;
  },

  async getDepartmentWorkflows(departmentId: string, params: QueryParams = {}): Promise<PaginatedResponse<PatientWorkflow>> {
    const response = await api.get(`/workflows/patient/department/${departmentId}`, { params });
    return response.data;
  },

  async assignStep(workflowId: string, stepOrder: number, userId: string): Promise<PatientWorkflow> {
    const response = await api.post(`/workflows/patient/${workflowId}/assign`, {
      stepOrder,
      userId,
    });
    return response.data;
  },

  async acceptStep(workflowId: string, stepOrder: number): Promise<PatientWorkflow> {
    const response = await api.post(`/workflows/patient/${workflowId}/accept/${stepOrder}`);
    return response.data;
  },

  async completeStep(workflowId: string, stepOrder: number, notes?: string): Promise<PatientWorkflow> {
    const response = await api.post(`/workflows/patient/${workflowId}/complete/${stepOrder}`, { notes });
    return response.data;
  },
};
