/**
 * Testimonial Service
 * API functions for testimonials
 */

import { ApiResponse } from '@/types/api-response';
import { api } from '@/lib/api';

// Types
export interface Testimonial {
  id: string;
  name: string;
  avatar: string | null;
  rating: number;
  comment: string;
  position: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTestimonialData {
  name: string;
  avatar?: string | null;
  rating: number;
  comment: string;
  position?: string | null;
}

export interface UpdateTestimonialData {
  name?: string;
  avatar?: string | null;
  rating?: number;
  comment?: string;
  position?: string | null;
}

export interface TestimonialsFilters {
  rating?: number;
  position?: string;
}

// Service
export const testimonialService = {
  async getTestimonials(filters?: TestimonialsFilters): Promise<Testimonial[]> {
    const params = new URLSearchParams();
    if (filters?.rating) {
      params.set('rating', String(filters.rating));
    }
    if (filters?.position) {
      params.set('position', filters.position);
    }
    const queryString = params.toString() ? `?${params.toString()}` : '';
    const response = await api.get<ApiResponse<Testimonial[]>>(`/testimonials${queryString}`);
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to fetch testimonials');
  },

  async getTestimonial(id: string): Promise<Testimonial> {
    const response = await api.get<ApiResponse<Testimonial>>(`/testimonials/${id}`);
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to fetch testimonial');
  },

  async createTestimonial(data: CreateTestimonialData): Promise<Testimonial> {
    const response = await api.post<ApiResponse<Testimonial>>('/testimonials', data);
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to create testimonial');
  },

  async updateTestimonial(id: string, data: UpdateTestimonialData): Promise<Testimonial> {
    const response = await api.put<ApiResponse<Testimonial>>(`/testimonials/${id}`, data);
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to update testimonial');
  },

  async deleteTestimonial(id: string): Promise<void> {
    const response = await api.delete<ApiResponse<{ id: string }>>(`/testimonials/${id}`);
    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to delete testimonial');
    }
  },
};
