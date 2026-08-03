/**
 * Package Hooks
 * React Query hooks for packages
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { packageService, CreatePackageData, UpdatePackageData, PackagesFilters } from '@/services/package.service';
import { toast } from 'sonner';

// Query keys
export const packageKeys = {
  all: ['packages'] as const,
  lists: () => [...packageKeys.all, 'list'] as const,
  list: (filters: PackagesFilters = {}) => [...packageKeys.lists(), filters] as const,
  details: () => [...packageKeys.all, 'detail'] as const,
  detail: (slug: string) => [...packageKeys.details(), slug] as const,
};

// Packages Hooks
export function usePackages(filters?: PackagesFilters) {
  return useQuery({
    queryKey: packageKeys.list(filters || {}),
    queryFn: () => packageService.getPackages(filters),
  });
}

export function usePackage(slug: string) {
  return useQuery({
    queryKey: packageKeys.detail(slug),
    queryFn: () => packageService.getPackage(slug),
    enabled: !!slug,
  });
}

export function useCreatePackage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreatePackageData) => packageService.createPackage(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: packageKeys.lists() });
      toast.success('Paket berhasil ditambahkan');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Gagal menambahkan paket');
    },
  });
}

export function useUpdatePackage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ slug, data }: { slug: string; data: UpdatePackageData }) =>
      packageService.updatePackage(slug, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: packageKeys.lists() });
      queryClient.invalidateQueries({ queryKey: packageKeys.detail(variables.slug) });
      toast.success('Paket berhasil diperbarui');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Gagal memperbarui paket');
    },
  });
}

export function useDeletePackage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (slug: string) => packageService.deletePackage(slug),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: packageKeys.lists() });
      toast.success('Paket berhasil dihapus');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Gagal menghapus paket');
    },
  });
}
