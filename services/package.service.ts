/**
 * Package Service
 * API functions for packages
 */

import { ApiResponse } from '@/types/api-response';
import { api } from '@/lib/api';

// Types
export interface PackageCategory {
  id: string;
  slug: string;
  name: string;
  description?: string | null;
  imageUrl?: string | null;
}

export interface Package {
  id: string;
  slug: string;
  title: string;
  description: string;
  categoryId: string;
  category?: PackageCategory | null;
  duration: string;
  price: number;
  priceDisplay: string | null;
  imageUrl: string;
  content: string;
  sortOrder: number;
  published: boolean;
  publishedAt: Date | null;
  createdAt: string;
  updatedAt: string;
  recommendations?: Recommendation[];
}

export interface Recommendation {
  id: string;
  sourceType: string;
  sourceId: string;
  targetType: string;
  targetId: string;
  position: number;
  createdAt: string;
}

export interface CreatePackageData {
  title: string;
  description: string;
  categoryId?: string | null;
  duration: string;
  price: number;
  priceDisplay?: string | null;
  imageUrl?: string | null;
  content: string;
  sortOrder?: number;
  published?: boolean;
  publishedAt?: Date | null;
  recommendations?: RecommendationInput[];
}

export interface UpdatePackageData {
  title?: string;
  description?: string;
  categoryId?: string;
  duration?: string;
  price?: number;
  priceDisplay?: string | null;
  imageUrl?: string;
  content?: string;
  sortOrder?: number;
  published?: boolean;
  publishedAt?: Date | null;
  recommendations?: RecommendationInput[];
}

export interface RecommendationInput {
  targetType: string;
  targetId: string;
  position?: number;
}

export interface PackagesFilters {
  search?: string;
  categoryId?: string;
  published?: boolean;
}

// Service
export const packageService = {
  async getPackages(filters?: PackagesFilters): Promise<Package[]> {
    const params = new URLSearchParams();
    if (filters?.categoryId) {
      params.set('category', filters.categoryId);
    }
    if (filters?.search) {
      params.set('search', filters.search);
    }
    if (filters?.published !== undefined) {
      params.set('published', String(filters.published));
    }
    const queryString = params.toString() ? `?${params.toString()}` : '';
    const response = await api.get<ApiResponse<Package[]>>(`/packages${queryString}`);
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to fetch packages');
  },

  async getPackage(slug: string): Promise<Package> {
    const response = await api.get<ApiResponse<Package>>(`/packages/${slug}`);
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to fetch package');
  },

  async createPackage(data: CreatePackageData): Promise<Package> {
    const response = await api.post<ApiResponse<Package>>('/packages', data);
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to create package');
  },

  async updatePackage(slug: string, data: UpdatePackageData): Promise<Package> {
    const response = await api.put<ApiResponse<Package>>(`/packages/${slug}`, data);
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to update package');
  },

  async deletePackage(slug: string): Promise<void> {
    const response = await api.delete<ApiResponse<{ id: string }>>(`/packages/${slug}`);
    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to delete package');
    }
  },
};
