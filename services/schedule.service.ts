/**
 * Schedule Service
 * API functions for trip schedules
 */

import { ApiResponse } from '@/types/api-response';
import { api } from '@/lib/api';

// Types
export type ScheduleStatus = 'AVAILABLE' | 'FULL';

export interface PackageBasic {
  id: string;
  slug: string;
  title: string;
  imageUrl: string;
  price: number;
  duration: string;
  category?: {
    id: string;
    slug: string;
    name: string;
  } | null;
}

export interface TripSchedule {
  id: string;
  packageId: string;
  package: PackageBasic;
  date: string;
  status: ScheduleStatus;
  hasSeat: boolean;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateScheduleData {
  packageId: string;
  date: string;
  status?: ScheduleStatus;
  hasSeat?: boolean;
  notes?: string;
}

export interface UpdateScheduleData {
  packageId?: string;
  date?: string;
  status?: ScheduleStatus;
  hasSeat?: boolean;
  notes?: string;
}

export interface SchedulesFilters {
  packageId?: string;
  month?: number;
  year?: number;
  status?: ScheduleStatus;
}

// Service
export const scheduleService = {
  async getSchedules(filters?: SchedulesFilters): Promise<TripSchedule[]> {
    const params = new URLSearchParams();
    if (filters?.packageId) {
      params.set('packageId', filters.packageId);
    }
    if (filters?.month) {
      params.set('month', String(filters.month));
    }
    if (filters?.year) {
      params.set('year', String(filters.year));
    }
    if (filters?.status) {
      params.set('status', filters.status);
    }
    const queryString = params.toString() ? `?${params.toString()}` : '';
    const response = await api.get<ApiResponse<TripSchedule[]>>(`/schedules${queryString}`);
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to fetch schedules');
  },

  async getSchedule(id: string): Promise<TripSchedule> {
    const response = await api.get<ApiResponse<TripSchedule>>(`/schedules/${id}`);
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to fetch schedule');
  },

  async getSchedulesByPackage(packageId: string, filters?: Omit<SchedulesFilters, 'packageId'>): Promise<TripSchedule[]> {
    const params = new URLSearchParams();
    if (filters?.month) {
      params.set('month', String(filters.month));
    }
    if (filters?.year) {
      params.set('year', String(filters.year));
    }
    if (filters?.status) {
      params.set('status', filters.status);
    }
    const queryString = params.toString() ? `?${params.toString()}` : '';
    const response = await api.get<ApiResponse<TripSchedule[]>>(`/schedules/by-package/${packageId}${queryString}`);
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to fetch package schedules');
  },

  async createSchedule(data: CreateScheduleData): Promise<TripSchedule> {
    const response = await api.post<ApiResponse<TripSchedule>>('/schedules', data);
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to create schedule');
  },

  async updateSchedule(id: string, data: UpdateScheduleData): Promise<TripSchedule> {
    const response = await api.put<ApiResponse<TripSchedule>>(`/schedules/${id}`, data);
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to update schedule');
  },

  async deleteSchedule(id: string): Promise<void> {
    const response = await api.delete<ApiResponse<{ id: string }>>(`/schedules/${id}`);
    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to delete schedule');
    }
  },
};
