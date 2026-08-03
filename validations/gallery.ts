import { z } from "zod";

export const galleryItemFormSchema = z.object({
  url: z.string().url("Format URL tidak valid").nullable().optional(),
  title: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  categoryId: z.string().uuid("Format kategori tidak valid").nullable().optional(),
  order: z.number(),
});

export type GalleryItemFormValues = z.infer<typeof galleryItemFormSchema>;
