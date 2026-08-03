import { z } from "zod";

// Recommendation schema (embedded)
// targetType & targetId = yang direkomendasikan oleh package ini
const recommendationSchema = z.object({
  targetType: z.string().min(1, "Target type is required"),
  targetId: z.string().uuid("Invalid target ID format"),
  position: z.number().int().optional(),
});

export const createPackageSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  categoryId: z.string().uuid("Invalid category ID format"),
  duration: z.string().min(1, "Duration is required"),
  price: z.number().int().positive("Price must be a positive integer"),
  priceDisplay: z.string().optional(),
  imageUrl: z.string().url("Invalid image URL format"),
  content: z.string().min(1, "Content is required"),
  sortOrder: z.number().int().optional(),
  published: z.boolean().optional(),
  recommendations: z.array(recommendationSchema).optional(),
});

export const updatePackageSchema = z.object({
  title: z.string().min(1, "Title is required").optional(),
  description: z.string().min(1, "Description is required").optional(),
  categoryId: z.string().uuid("Invalid category ID format").optional(),
  duration: z.string().min(1, "Duration is required").optional(),
  price: z.number().int().positive("Price must be a positive integer").optional(),
  priceDisplay: z.string().optional(),
  imageUrl: z.string().url("Invalid image URL format").optional(),
  content: z.string().min(1, "Content is required").optional(),
  sortOrder: z.number().int().optional(),
  published: z.boolean().optional(),
  recommendations: z.array(recommendationSchema).optional(),
});

export type CreatePackageInput = z.infer<typeof createPackageSchema>;
export type UpdatePackageInput = z.infer<typeof updatePackageSchema>;
export type RecommendationInput = z.infer<typeof recommendationSchema>;
