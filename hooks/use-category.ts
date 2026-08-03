/**
 * Category Hooks
 * React Query hooks for categories
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { categoryService } from '@/services/category.service';
import { toast } from 'sonner';

// Query keys
export const categoryKeys = {
  all: ['categories'] as const,
  articles: () => [...categoryKeys.all, 'articles'] as const,
  article: (slug: string) => [...categoryKeys.articles(), slug] as const,
  destinations: () => [...categoryKeys.all, 'destinations'] as const,
  destination: (slug: string) => [...categoryKeys.destinations(), slug] as const,
  packages: () => [...categoryKeys.all, 'packages'] as const,
  package: (slug: string) => [...categoryKeys.packages(), slug] as const,
  gallery: () => [...categoryKeys.all, 'gallery'] as const,
  galleryItem: (slug: string) => [...categoryKeys.gallery(), slug] as const,
};

// Article Categories Hooks
export function useArticleCategories() {
  return useQuery({
    queryKey: categoryKeys.articles(),
    queryFn: () => categoryService.getArticleCategories(),
  });
}

export function useArticleCategory(slug: string) {
  return useQuery({
    queryKey: categoryKeys.article(slug),
    queryFn: () => categoryService.getArticleCategory(slug),
    enabled: !!slug,
  });
}

export function useCreateArticleCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (name: string) => categoryService.createArticleCategory(name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.articles() });
      toast.success('Kategori artikel berhasil ditambahkan');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Gagal menambahkan kategori artikel');
    },
  });
}

export function useUpdateArticleCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ slug, name }: { slug: string; name: string }) =>
      categoryService.updateArticleCategory(slug, name),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.articles() });
      queryClient.invalidateQueries({ queryKey: categoryKeys.article(variables.slug) });
      toast.success('Kategori artikel berhasil diperbarui');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Gagal memperbarui kategori artikel');
    },
  });
}

export function useDeleteArticleCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (slug: string) => categoryService.deleteArticleCategory(slug),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.articles() });
      toast.success('Kategori artikel berhasil dihapus');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Gagal menghapus kategori artikel');
    },
  });
}

// Destination Categories Hooks
export function useDestinationCategories() {
  return useQuery({
    queryKey: categoryKeys.destinations(),
    queryFn: () => categoryService.getDestinationCategories(),
  });
}

export function useDestinationCategory(slug: string) {
  return useQuery({
    queryKey: categoryKeys.destination(slug),
    queryFn: () => categoryService.getDestinationCategory(slug),
    enabled: !!slug,
  });
}

export function useCreateDestinationCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { name: string; description?: string; imageUrl?: string }) =>
      categoryService.createDestinationCategory(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.destinations() });
      toast.success('Kategori destinasi berhasil ditambahkan');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Gagal menambahkan kategori destinasi');
    },
  });
}

export function useUpdateDestinationCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ slug, data }: { slug: string; data: { name: string; description?: string; imageUrl?: string } }) =>
      categoryService.updateDestinationCategory(slug, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.destinations() });
      queryClient.invalidateQueries({ queryKey: categoryKeys.destination(variables.slug) });
      toast.success('Kategori destinasi berhasil diperbarui');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Gagal memperbarui kategori destinasi');
    },
  });
}

export function useDeleteDestinationCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (slug: string) => categoryService.deleteDestinationCategory(slug),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.destinations() });
      toast.success('Kategori destinasi berhasil dihapus');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Gagal menghapus kategori destinasi');
    },
  });
}

// Package Categories Hooks
export function usePackageCategories() {
  return useQuery({
    queryKey: categoryKeys.packages(),
    queryFn: () => categoryService.getPackageCategories(),
  });
}

export function usePackageCategory(slug: string) {
  return useQuery({
    queryKey: categoryKeys.package(slug),
    queryFn: () => categoryService.getPackageCategory(slug),
    enabled: !!slug,
  });
}

export function useCreatePackageCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { name: string; description?: string; imageUrl?: string }) =>
      categoryService.createPackageCategory(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.packages() });
      toast.success('Kategori paket berhasil ditambahkan');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Gagal menambahkan kategori paket');
    },
  });
}

export function useUpdatePackageCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ slug, data }: { slug: string; data: { name: string; description?: string; imageUrl?: string } }) =>
      categoryService.updatePackageCategory(slug, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.packages() });
      queryClient.invalidateQueries({ queryKey: categoryKeys.package(variables.slug) });
      toast.success('Kategori paket berhasil diperbarui');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Gagal memperbarui kategori paket');
    },
  });
}

export function useDeletePackageCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (slug: string) => categoryService.deletePackageCategory(slug),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.packages() });
      toast.success('Kategori paket berhasil dihapus');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Gagal menghapus kategori paket');
    },
  });
}

// Gallery Categories Hooks
export function useGalleryCategories() {
  return useQuery({
    queryKey: categoryKeys.gallery(),
    queryFn: () => categoryService.getGalleryCategories(),
  });
}

export function useGalleryCategory(id: string) {
  return useQuery({
    queryKey: categoryKeys.galleryItem(id),
    queryFn: () => categoryService.getGalleryCategory(id),
    enabled: !!id,
  });
}

export function useCreateGalleryCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (name: string) => categoryService.createGalleryCategory(name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.gallery() });
      toast.success('Kategori galeri berhasil ditambahkan');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Gagal menambahkan kategori galeri');
    },
  });
}

export function useUpdateGalleryCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) =>
      categoryService.updateGalleryCategory(id, name),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.gallery() });
      queryClient.invalidateQueries({ queryKey: categoryKeys.galleryItem(variables.id) });
      toast.success('Kategori galeri berhasil diperbarui');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Gagal memperbarui kategori galeri');
    },
  });
}

export function useDeleteGalleryCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => categoryService.deleteGalleryCategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.gallery() });
      toast.success('Kategori galeri berhasil dihapus');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Gagal menghapus kategori galeri');
    },
  });
}
