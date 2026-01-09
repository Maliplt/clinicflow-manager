import api from '@/lib/api';

export interface ActivityLog {
  _id: string;
  action: string;
  entity: string;
  entityId?: string;
  userId?: string;
  userFullName?: string;
  userEmail?: string;
  userRole?: string;
  description?: string;
  metadata?: Record<string, any>;
  previousData?: Record<string, any>;
  newData?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  isSystemAction?: boolean;
  createdAt: string;
}

export interface ActivityLogQuery {
  page?: number;
  limit?: number;
  action?: string;
  entity?: string;
  entityId?: string;
  userId?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
}

export interface ActivityLogStats {
  totalLogs: number;
  todayLogs: number;
  actionCounts: { action: string; count: number }[];
  entityCounts: { entity: string; count: number }[];
  recentLogins: ActivityLog[];
}

export const activityLogService = {
  getAll: async (query?: ActivityLogQuery) => {
    const params = new URLSearchParams();
    if (query) {
      Object.entries(query).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          params.append(key, String(value));
        }
      });
    }
    const response = await api.get(`/activity-logs?${params.toString()}`);
    return response.data;
  },

  getStats: async (): Promise<ActivityLogStats> => {
    const response = await api.get('/activity-logs/stats');
    return response.data;
  },

  getByEntity: async (entity: string, entityId: string): Promise<ActivityLog[]> => {
    const response = await api.get(`/activity-logs/entity?entity=${entity}&entityId=${entityId}`);
    return response.data;
  },

  getByUser: async (userId: string, limit?: number): Promise<ActivityLog[]> => {
    const url = limit 
      ? `/activity-logs/user?userId=${userId}&limit=${limit}`
      : `/activity-logs/user?userId=${userId}`;
    const response = await api.get(url);
    return response.data;
  },
};
