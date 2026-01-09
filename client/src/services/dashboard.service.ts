import api from '@/lib/api';

export interface DashboardStats {
  totalPatients: number;
  activePatients: number;
  totalAppointments: number;
  todayAppointments: number;
  pendingAppointments: number;
  completedAppointments: number;
  cancelledAppointments: number;
  totalTasks: number;
  pendingTasks: number;
  inProgressTasks: number;
  completedTasks: number;
  totalUsers: number;
  totalDoctors: number;
  totalSecretaries: number;
}

export interface RecentPatient {
  _id: string;
  firstName: string;
  lastName: string;
  phone: string;
  createdAt: string;
}

export interface UpcomingAppointment {
  _id: string;
  date: string;
  timeSlot: string;
  status: string;
  patientId: {
    firstName: string;
    lastName: string;
  };
  doctorId: {
    fullName: string;
  };
}

export interface PendingTask {
  _id: string;
  title: string;
  priority: string;
  status: string;
  dueDate?: string;
  assignedTo: {
    fullName: string;
  };
}

/**
 * Dashboard API Service
 * Dashboard istatistikleri ve özet bilgileri için API çağrıları
 */
export const dashboardService = {
  /**
   * Dashboard istatistiklerini getir
   */
  getStats: async (): Promise<DashboardStats> => {
    const response = await api.get<DashboardStats>('/dashboard/stats');
    return response.data;
  },

  /**
   * Son eklenen hastaları getir
   */
  getRecentPatients: async (): Promise<RecentPatient[]> => {
    const response = await api.get<RecentPatient[]>('/dashboard/recent-patients');
    return response.data;
  },

  /**
   * Yaklaşan randevuları getir
   */
  getUpcomingAppointments: async (): Promise<UpcomingAppointment[]> => {
    const response = await api.get<UpcomingAppointment[]>('/dashboard/upcoming-appointments');
    return response.data;
  },

  /**
   * Bekleyen görevleri getir
   */
  getPendingTasks: async (): Promise<PendingTask[]> => {
    const response = await api.get<PendingTask[]>('/dashboard/pending-tasks');
    return response.data;
  },
};

export default dashboardService;
