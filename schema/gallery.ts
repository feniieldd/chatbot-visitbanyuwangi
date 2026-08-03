import { z } from "zod";

export const createGalleryItemSchema = z.object({
  url: z.string().url("Invalid image URL format"),
  title: z.string().optional(),
  description: z.string().optional(),
  categoryId: z.string().uuid("Invalid category ID format"),
  order: z.number().int().optional(),
});

// Update schema - only order field can be updated
export const updateGalleryItemSchema = z.object({
  order: z.number().int("Order must be an integer"),
});

export type CreateGalleryItemInput = z.infer<typeof createGalleryItemSchema>;
export type UpdateGalleryItemInput = z.infer<typeof updateGalleryItemSchema>;
