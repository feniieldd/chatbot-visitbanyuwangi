/**
 * Destination Service
 * API functions for destinations
 */

import { ApiResponse } from '@/types/api-response';
import { api } from '@/lib/api';

// Types
export interface DestinationCategory {
  id: string;
  slug: string;
  name: string;
  description?: string | null;
  imageUrl?: string | null;
}

export interface Destination {
  id: string;
  slug: string;
  title: string;
  description: string;
  categoryId: string;
  category?: DestinationCategory | null;
  location: string;
  imageUrl: string;
  content: string;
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

export interface CreateDestinationData {
  title: string;
  description: string;
  categoryId?: string | null;
  location: string;
  imageUrl?: string | null;
  content: string;
  published?: boolean;
  publishedAt?: Date | null;
  recommendations?: RecommendationInput[];
}

export interface UpdateDestinationData {
  title?: string;
  description?: string;
  categoryId?: string;
  location?: string;
  imageUrl?: string;
  content?: string;
  published?: boolean;
  publishedAt?: Date | null;
  recommendations?: RecommendationInput[];
}

export interface RecommendationInput {
  targetType: string;
  targetId: string;
  position?: number;
}

export interface DestinationsFilters {
  search?: string;
  categoryId?: string;
  published?: boolean;
}

// Service
export const destinationService = {
  async getDestinations(filters?: DestinationsFilters): Promise<Destination[]> {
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
    const response = await api.get<ApiResponse<Destination[]>>(`/destinations${queryString}`);
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to fetch destinations');
  },

  async getDestination(slug: string): Promise<Destination> {
    const response = await api.get<ApiResponse<Destination>>(`/destinations/${slug}`);
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to fetch destination');
  },

  async createDestination(data: CreateDestinationData): Promise<Destination> {
    const response = await api.post<ApiResponse<Destination>>('/destinations', data);
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to create destination');
  },

  async updateDestination(slug: string, data: UpdateDestinationData): Promise<Destination> {
    const response = await api.put<ApiResponse<Destination>>(`/destinations/${slug}`, data);
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to update destination');
  },

  async deleteDestination(slug: string): Promise<void> {
    const response = await api.delete<ApiResponse<{ id: string }>>(`/destinations/${slug}`);
    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to delete destination');
    }
  },
};
