/**
 * Schedule Hooks
 * React Query hooks for trip schedules
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { scheduleService, CreateScheduleData, UpdateScheduleData, SchedulesFilters } from '@/services/schedule.service';
import { toast } from 'sonner';

// Query keys
export const scheduleKeys = {
  all: ['schedules'] as const,
  lists: () => [...scheduleKeys.all, 'list'] as const,
  list: (filters: SchedulesFilters = {}) => [...scheduleKeys.lists(), filters] as const,
  details: () => [...scheduleKeys.all, 'detail'] as const,
  detail: (id: string) => [...scheduleKeys.details(), id] as const,
  packages: () => [...scheduleKeys.all, 'package'] as const,
  package: (packageId: string, filters: Omit<SchedulesFilters, 'packageId'> = {}) =>
    [...scheduleKeys.packages(), packageId, filters] as const,
};

// Schedules Hooks
export function useSchedules(filters?: SchedulesFilters) {
  return useQuery({
    queryKey: scheduleKeys.list(filters || {}),
    queryFn: () => scheduleService.getSchedules(filters),
  });
}

export function useSchedule(id: string) {
  return useQuery({
    queryKey: scheduleKeys.detail(id),
    queryFn: () => scheduleService.getSchedule(id),
    enabled: !!id,
  });
}

export function usePackageSchedules(packageId: string, filters?: Omit<SchedulesFilters, 'packageId'>) {
  return useQuery({
    queryKey: scheduleKeys.package(packageId, filters || {}),
    queryFn: () => scheduleService.getSchedulesByPackage(packageId, filters),
    enabled: !!packageId,
  });
}

export function useCreateSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateScheduleData) => scheduleService.createSchedule(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: scheduleKeys.lists() });
      toast.success('Jadwal berhasil ditambahkan');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Gagal menambahkan jadwal');
    },
  });
}

export function useUpdateSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateScheduleData }) =>
      scheduleService.updateSchedule(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: scheduleKeys.lists() });
      queryClient.invalidateQueries({ queryKey: scheduleKeys.detail(variables.id) });
      toast.success('Jadwal berhasil diperbarui');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Gagal memperbarui jadwal');
    },
  });
}

export function useDeleteSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => scheduleService.deleteSchedule(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: scheduleKeys.lists() });
      toast.success('Jadwal berhasil dihapus');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Gagal menghapus jadwal');
    },
  });
}
