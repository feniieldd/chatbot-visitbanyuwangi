import { z } from "zod";

export const createTestimonialSchema = z.object({
  name: z.string().min(1, "Name is required"),
  avatar: z.string().url("Invalid avatar URL format").optional(),
  rating: z.number().int().min(1, "Rating must be at least 1").max(5, "Rating must be at most 5"),
  comment: z.string().min(1, "Comment is required"),
  position: z.string().optional(),
});

export const updateTestimonialSchema = z.object({
  name: z.string().min(1, "Name is required").optional(),
  avatar: z.string().url("Invalid avatar URL format").optional(),
  rating: z.number().int().min(1, "Rating must be at least 1").max(5, "Rating must be at most 5").optional(),
  comment: z.string().min(1, "Comment is required").optional(),
  position: z.string().optional(),
});

export type CreateTestimonialInput = z.infer<typeof createTestimonialSchema>;
export type UpdateTestimonialInput = z.infer<typeof updateTestimonialSchema>;
