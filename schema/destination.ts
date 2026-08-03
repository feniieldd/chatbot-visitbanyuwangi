import { z } from "zod";

// Recommendation schema (embedded)
// targetType & targetId = yang direkomendasikan oleh destination ini
const recommendationSchema = z.object({
  targetType: z.string().min(1, "Target type is required"),
  targetId: z.string().uuid("Invalid target ID format"),
  position: z.number().int().optional(),
});

export const createDestinationSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  categoryId: z.string().uuid("Invalid category ID format"),
  location: z.string().min(1, "Location is required"),
  imageUrl: z.string().url("Invalid image URL format"),
  content: z.string().min(1, "Content is required"),
  published: z.boolean().optional(),
  recommendations: z.array(recommendationSchema).optional(),
});

export const updateDestinationSchema = z.object({
  title: z.string().min(1, "Title is required").optional(),
  description: z.string().min(1, "Description is required").optional(),
  categoryId: z.string().uuid("Invalid category ID format").optional(),
  location: z.string().min(1, "Location is required").optional(),
  imageUrl: z.string().url("Invalid image URL format").optional(),
  content: z.string().min(1, "Content is required").optional(),
  published: z.boolean().optional(),
  recommendations: z.array(recommendationSchema).optional(),
});

export type CreateDestinationInput = z.infer<typeof createDestinationSchema>;
export type UpdateDestinationInput = z.infer<typeof updateDestinationSchema>;
export type RecommendationInput = z.infer<typeof recommendationSchema>;
