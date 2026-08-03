/**
 * Gallery Hooks
 * React Query hooks for gallery items
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { galleryService, CreateGalleryItemData, UpdateGalleryItemData, GalleryItemsFilters } from '@/services/gallery.service';
import { toast } from 'sonner';

// Query keys
export const galleryKeys = {
  all: ['gallery'] as const,
  items: () => [...galleryKeys.all, 'items'] as const,
  item: (id: string) => [...galleryKeys.items(), id] as const,
};

// Gallery Items Hooks
export function useGalleryItems(filters?: GalleryItemsFilters) {
  return useQuery({
    queryKey: [...galleryKeys.items(), filters],
    queryFn: () => galleryService.getGalleryItems(filters),
  });
}

export function useGalleryItem(id: string) {
  return useQuery({
    queryKey: galleryKeys.item(id),
    queryFn: () => galleryService.getGalleryItem(id),
    enabled: !!id,
  });
}

export function useCreateGalleryItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateGalleryItemData) => galleryService.createGalleryItem(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: galleryKeys.items() });
      toast.success('Item galeri berhasil ditambahkan');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Gagal menambahkan item galeri');
    },
  });
}

export function useUpdateGalleryItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateGalleryItemData }) =>
      galleryService.updateGalleryItem(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: galleryKeys.items() });
      queryClient.invalidateQueries({ queryKey: galleryKeys.item(variables.id) });
      toast.success('Item galeri berhasil diperbarui');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Gagal memperbarui item galeri');
    },
  });
}

export function useDeleteGalleryItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => galleryService.deleteGalleryItem(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: galleryKeys.items() });
      toast.success('Item galeri berhasil dihapus');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Gagal menghapus item galeri');
    },
  });
}

export function useReorderGalleryItems() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (items: { id: string; order: number }[]) =>
      galleryService.reorderGalleryItems(items),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: galleryKeys.items() });
      toast.success('Urutan galeri berhasil diperbarui');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Gagal mengubah urutan galeri');
    },
  });
}
