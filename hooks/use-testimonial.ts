/**
 * Testimonial Hooks
 * React Query hooks for testimonials
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { testimonialService, CreateTestimonialData, UpdateTestimonialData, TestimonialsFilters } from '@/services/testimonial.service';
import { toast } from 'sonner';

// Query keys
export const testimonialKeys = {
  all: ['testimonials'] as const,
  lists: () => [...testimonialKeys.all, 'list'] as const,
  list: (filters: TestimonialsFilters = {}) => [...testimonialKeys.lists(), filters] as const,
  details: () => [...testimonialKeys.all, 'detail'] as const,
  detail: (id: string) => [...testimonialKeys.details(), id] as const,
};

// Testimonials Hooks
export function useTestimonials(filters?: TestimonialsFilters) {
  return useQuery({
    queryKey: testimonialKeys.list(filters || {}),
    queryFn: () => testimonialService.getTestimonials(filters),
  });
}

export function useTestimonial(id: string) {
  return useQuery({
    queryKey: testimonialKeys.detail(id),
    queryFn: () => testimonialService.getTestimonial(id),
    enabled: !!id,
  });
}

export function useCreateTestimonial() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateTestimonialData) => testimonialService.createTestimonial(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: testimonialKeys.lists() });
      toast.success('Testimoni berhasil ditambahkan');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Gagal menambahkan testimoni');
    },
  });
}

export function useUpdateTestimonial() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTestimonialData }) =>
      testimonialService.updateTestimonial(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: testimonialKeys.lists() });
      queryClient.invalidateQueries({ queryKey: testimonialKeys.detail(variables.id) });
      toast.success('Testimoni berhasil diperbarui');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Gagal memperbarui testimoni');
    },
  });
}

export function useDeleteTestimonial() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => testimonialService.deleteTestimonial(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: testimonialKeys.lists() });
      toast.success('Testimoni berhasil dihapus');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Gagal menghapus testimoni');
    },
  });
}
