/**
 * Category Service
 * API functions for all categories
 */

import { ApiResponse } from '@/types/api-response';
import { api } from '@/lib/api';

// Types
export interface ArticleCategory {
  id: string;
  slug: string;
  name: string;
}

export interface DestinationCategory {
  id: string;
  slug: string;
  name: string;
  description?: string | null;
  imageUrl?: string | null;
}

export interface PackageCategory {
  id: string;
  slug: string;
  name: string;
  description?: string | null;
  imageUrl?: string | null;
}

export interface GalleryCategory {
  id: string;
  slug: string;
  name: string;
}

export type CategoryType = 'articles' | 'destinations' | 'packages' | 'gallery';

// Service
export const categoryService = {
  // Article Categories
  async getArticleCategories(): Promise<ArticleCategory[]> {
    const response = await api.get<ApiResponse<ArticleCategory[]>>('/categories/articles');
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to fetch article categories');
  },

  async getArticleCategory(slug: string): Promise<ArticleCategory> {
    const response = await api.get<ApiResponse<ArticleCategory>>(`/categories/articles/${slug}`);
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to fetch article category');
  },

  async createArticleCategory(name: string): Promise<ArticleCategory> {
    const response = await api.post<ApiResponse<ArticleCategory>>('/categories/articles', { name });
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to create article category');
  },

  async updateArticleCategory(slug: string, name: string): Promise<ArticleCategory> {
    const response = await api.put<ApiResponse<ArticleCategory>>(`/categories/articles/${slug}`, { name });
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to update article category');
  },

  async deleteArticleCategory(slug: string): Promise<void> {
    const response = await api.delete<ApiResponse<{ id: string }>>(`/categories/articles/${slug}`);
    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to delete article category');
    }
  },

  // Destination Categories
  async getDestinationCategories(): Promise<DestinationCategory[]> {
    const response = await api.get<ApiResponse<DestinationCategory[]>>('/categories/destinations');
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to fetch destination categories');
  },

  async getDestinationCategory(slug: string): Promise<DestinationCategory> {
    const response = await api.get<ApiResponse<DestinationCategory>>(`/categories/destinations/${slug}`);
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to fetch destination category');
  },

  async createDestinationCategory(data: { name: string; description?: string; imageUrl?: string }): Promise<DestinationCategory> {
    const response = await api.post<ApiResponse<DestinationCategory>>('/categories/destinations', data);
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to create destination category');
  },

  async updateDestinationCategory(slug: string, data: { name: string; description?: string; imageUrl?: string }): Promise<DestinationCategory> {
    const response = await api.put<ApiResponse<DestinationCategory>>(`/categories/destinations/${slug}`, data);
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to update destination category');
  },

  async deleteDestinationCategory(slug: string): Promise<void> {
    const response = await api.delete<ApiResponse<{ id: string }>>(`/categories/destinations/${slug}`);
    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to delete destination category');
    }
  },

  // Package Categories
  async getPackageCategories(): Promise<PackageCategory[]> {
    const response = await api.get<ApiResponse<PackageCategory[]>>('/categories/packages');
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to fetch package categories');
  },

  async getPackageCategory(slug: string): Promise<PackageCategory> {
    const response = await api.get<ApiResponse<PackageCategory>>(`/categories/packages/${slug}`);
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to fetch package category');
  },

  async createPackageCategory(data: { name: string; description?: string; imageUrl?: string }): Promise<PackageCategory> {
    const response = await api.post<ApiResponse<PackageCategory>>('/categories/packages', data);
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to create package category');
  },

  async updatePackageCategory(slug: string, data: { name: string; description?: string; imageUrl?: string }): Promise<PackageCategory> {
    const response = await api.put<ApiResponse<PackageCategory>>(`/categories/packages/${slug}`, data);
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to update package category');
  },

  async deletePackageCategory(slug: string): Promise<void> {
    const response = await api.delete<ApiResponse<{ id: string }>>(`/categories/packages/${slug}`);
    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to delete package category');
    }
  },

  // Gallery Categories
  async getGalleryCategories(): Promise<GalleryCategory[]> {
    const response = await api.get<ApiResponse<GalleryCategory[]>>('/categories/gallery');
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to fetch gallery categories');
  },

  async getGalleryCategory(id: string): Promise<GalleryCategory> {
    const response = await api.get<ApiResponse<GalleryCategory>>(`/categories/gallery/${id}`);
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to fetch gallery category');
  },

  async createGalleryCategory(name: string): Promise<GalleryCategory> {
    const response = await api.post<ApiResponse<GalleryCategory>>('/categories/gallery', { name });
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to create gallery category');
  },

  async updateGalleryCategory(id: string, name: string): Promise<GalleryCategory> {
    const response = await api.put<ApiResponse<GalleryCategory>>(`/categories/gallery/${id}`, { name });
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to update gallery category');
  },

  async deleteGalleryCategory(id: string): Promise<void> {
    const response = await api.delete<ApiResponse<{ id: string }>>(`/categories/gallery/${id}`);
    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to delete gallery category');
    }
  },
};
