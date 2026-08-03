import { z } from "zod";

// Base category schema (common fields)
const baseCategorySchema = {
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  imageUrl: z.string().url("Invalid image URL format").optional(),
};

// Destination Category
export const createDestinationCategorySchema = z.object({
  ...baseCategorySchema,
});

export const updateDestinationCategorySchema = z.object({
  name: z.string().min(1, "Name is required").optional(),
  description: z.string().optional(),
  imageUrl: z.string().url("Invalid image URL format").optional(),
});

// Package Category
export const createPackageCategorySchema = z.object({
  ...baseCategorySchema,
});

export const updatePackageCategorySchema = z.object({
  name: z.string().min(1, "Name is required").optional(),
  description: z.string().optional(),
  imageUrl: z.string().url("Invalid image URL format").optional(),
});

// Article Category
export const createArticleCategorySchema = z.object({
  name: z.string().min(1, "Name is required"),
});

export const updateArticleCategorySchema = z.object({
  name: z.string().min(1, "Name is required").optional(),
});

// Gallery Category
export const createGalleryCategorySchema = z.object({
  name: z.string().min(1, "Name is required"),
});

export const updateGalleryCategorySchema = z.object({
  name: z.string().min(1, "Name is required").optional(),
});

// Types
export type CreateDestinationCategoryInput = z.infer<typeof createDestinationCategorySchema>;
export type UpdateDestinationCategoryInput = z.infer<typeof updateDestinationCategorySchema>;
export type CreatePackageCategoryInput = z.infer<typeof createPackageCategorySchema>;
export type UpdatePackageCategoryInput = z.infer<typeof updatePackageCategorySchema>;
export type CreateArticleCategoryInput = z.infer<typeof createArticleCategorySchema>;
export type UpdateArticleCategoryInput = z.infer<typeof updateArticleCategorySchema>;
export type CreateGalleryCategoryInput = z.infer<typeof createGalleryCategorySchema>;
export type UpdateGalleryCategoryInput = z.infer<typeof updateGalleryCategorySchema>;
