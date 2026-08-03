/**
 * Destination Hooks
 * React Query hooks for destinations
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { destinationService, CreateDestinationData, UpdateDestinationData, DestinationsFilters } from '@/services/destination.service';
import { toast } from 'sonner';

// Query keys
export const destinationKeys = {
  all: ['destinations'] as const,
  lists: () => [...destinationKeys.all, 'list'] as const,
  list: (filters: DestinationsFilters = {}) => [...destinationKeys.lists(), filters] as const,
  details: () => [...destinationKeys.all, 'detail'] as const,
  detail: (slug: string) => [...destinationKeys.details(), slug] as const,
};

// Destinations Hooks
export function useDestinations(filters?: DestinationsFilters) {
  return useQuery({
    queryKey: destinationKeys.list(filters || {}),
    queryFn: () => destinationService.getDestinations(filters),
  });
}

export function useDestination(slug: string) {
  return useQuery({
    queryKey: destinationKeys.detail(slug),
    queryFn: () => destinationService.getDestination(slug),
    enabled: !!slug,
  });
}

export function useCreateDestination() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateDestinationData) => destinationService.createDestination(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: destinationKeys.lists() });
      toast.success('Destinasi berhasil ditambahkan');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Gagal menambahkan destinasi');
    },
  });
}

export function useUpdateDestination() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ slug, data }: { slug: string; data: UpdateDestinationData }) =>
      destinationService.updateDestination(slug, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: destinationKeys.lists() });
      queryClient.invalidateQueries({ queryKey: destinationKeys.detail(variables.slug) });
      toast.success('Destinasi berhasil diperbarui');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Gagal memperbarui destinasi');
    },
  });
}

export function useDeleteDestination() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (slug: string) => destinationService.deleteDestination(slug),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: destinationKeys.lists() });
      toast.success('Destinasi berhasil dihapus');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Gagal menghapus destinasi');
    },
  });
}
