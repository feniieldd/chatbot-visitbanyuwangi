import { z } from "zod";

// Recommendation schema (embedded)
// targetType & targetId = yang direkomendasikan oleh article ini
const recommendationSchema = z.object({
  targetType: z.string().min(1, "Target type is required"),
  targetId: z.string().uuid("Invalid target ID format"),
  position: z.number().int().optional(),
});

export const createArticleSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  categoryId: z.string().uuid("Invalid category ID format").optional(),
  readTime: z.string().min(1, "Read time is required"),
  author: z.string().min(1, "Author is required"),
  coverImage: z.string().url("Invalid cover image URL format").optional(),
  content: z.string().min(1, "Content is required"),
  published: z.boolean().optional(),
  publishedAt: z.coerce.date().optional(),
  recommendations: z.array(recommendationSchema).optional(),
});

export const updateArticleSchema = z.object({
  title: z.string().min(1, "Title is required").optional(),
  description: z.string().min(1, "Description is required").optional(),
  categoryId: z.string().uuid("Invalid category ID format").optional(),
  readTime: z.string().min(1, "Read time is required").optional(),
  author: z.string().min(1, "Author is required").optional(),
  coverImage: z.string().url("Invalid cover image URL format").optional(),
  content: z.string().min(1, "Content is required").optional(),
  published: z.boolean().optional(),
  publishedAt: z.coerce.date().optional(),
  recommendations: z.array(recommendationSchema).optional(),
});

export type CreateArticleInput = z.infer<typeof createArticleSchema>;
export type UpdateArticleInput = z.infer<typeof updateArticleSchema>;
