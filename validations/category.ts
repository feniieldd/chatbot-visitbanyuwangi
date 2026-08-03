import { z } from "zod";

export const articleCategoryFormSchema = z.object({
  name: z.string().min(1, "Nama kategori wajib diisi").min(3, "Nama minimal 3 karakter"),
});

export type ArticleCategoryFormValues = z.infer<typeof articleCategoryFormSchema>;

export const destinationCategoryFormSchema = z.object({
  name: z.string().min(1, "Nama kategori wajib diisi").min(3, "Nama minimal 3 karakter"),
  description: z.string().nullable().optional(),
  imageUrl: z.string().url("Format URL tidak valid").nullable().optional(),
});

export type DestinationCategoryFormValues = z.infer<typeof destinationCategoryFormSchema>;

export const packageCategoryFormSchema = z.object({
  name: z.string().min(1, "Nama kategori wajib diisi").min(3, "Nama minimal 3 karakter"),
  description: z.string().nullable().optional(),
  imageUrl: z.string().url("Format URL tidak valid").nullable().optional(),
});

export type PackageCategoryFormValues = z.infer<typeof packageCategoryFormSchema>;

export const galleryCategoryFormSchema = z.object({
  name: z.string().min(1, "Nama kategori wajib diisi").min(3, "Nama minimal 3 karakter"),
});

export type GalleryCategoryFormValues = z.infer<typeof galleryCategoryFormSchema>;
