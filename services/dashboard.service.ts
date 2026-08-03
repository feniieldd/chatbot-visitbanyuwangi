/**
 * Dashboard Service
 * API functions for dashboard statistics and activity
 */

import { ApiResponse } from '@/types/api-response';
import { api } from '@/lib/api';

// Types
export interface EntityStats {
  total: number;
  published?: number;
  draft?: number;
}

export interface ActivityLog {
  id: string;
  action: string;
  entityType: string;
  entityName: string;
  user: string | null;
  createdAt: Date;
}

export interface DashboardStats {
  articles: EntityStats;
  destinations: EntityStats;
  packages: EntityStats;
  gallery: {
    total: number;
  };
  categories: {
    total: number;
  };
  recentActivity: ActivityLog[];
}

// Service
export const dashboardService = {
  async getDashboardStats(): Promise<DashboardStats> {
    const response = await api.get<ApiResponse<DashboardStats>>('/dashboard');
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to fetch dashboard stats');
  },
};
