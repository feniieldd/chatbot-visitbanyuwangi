/**
 * Gallery Service
 * API functions for gallery items
 */

import { ApiResponse } from '@/types/api-response';
import { api } from '@/lib/api';

// Types
export interface GalleryItem {
  id: string;
  url: string;
  title: string | null;
  description: string | null;
  categoryId: string;
  category?: {
    id: string;
    name: string;
  };
  order: number;
  createdAt: string;
}

export interface CreateGalleryItemData {
  url?: string | null;
  title?: string | null;
  description?: string | null;
  categoryId?: string | null;
  order?: number;
}

export interface UpdateGalleryItemData {
  url?: string | null;
  title?: string | null;
  description?: string | null;
  categoryId?: string | null;
  order?: number;
}

export interface GalleryItemsFilters {
  categoryId?: string;
  search?: string;
}

// Service
export const galleryService = {
  async getGalleryItems(filters?: GalleryItemsFilters): Promise<GalleryItem[]> {
    const params = new URLSearchParams();
    if (filters?.categoryId) {
      params.set('category', filters.categoryId);
    }
    if (filters?.search) {
      params.set('search', filters.search);
    }
    const queryString = params.toString() ? `?${params.toString()}` : '';
    const response = await api.get<ApiResponse<GalleryItem[]>>(`/gallery${queryString}`);
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to fetch gallery items');
  },

  async getGalleryItem(id: string): Promise<GalleryItem> {
    const response = await api.get<ApiResponse<GalleryItem>>(`/gallery/${id}`);
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to fetch gallery item');
  },

  async createGalleryItem(data: CreateGalleryItemData): Promise<GalleryItem> {
    const response = await api.post<ApiResponse<GalleryItem>>('/gallery', data);
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to create gallery item');
  },

  async updateGalleryItem(id: string, data: UpdateGalleryItemData): Promise<GalleryItem> {
    const response = await api.put<ApiResponse<GalleryItem>>(`/gallery/${id}`, data);
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to update gallery item');
  },

  async deleteGalleryItem(id: string): Promise<void> {
    const response = await api.delete<ApiResponse<{ id: string }>>(`/gallery/${id}`);
    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to delete gallery item');
    }
  },

  async reorderGalleryItems(items: { id: string; order: number }[]): Promise<void> {
    const response = await api.post<ApiResponse<{ success: true }>>('/gallery/reorder', { items });
    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to reorder gallery items');
    }
  },
};
