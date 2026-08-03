import { z } from "zod";

const recommendationSchema = z.object({
  targetType: z.string(),
  targetId: z.string().uuid(),
  position: z.number().optional(),
});

export const destinationFormSchema = z.object({
  title: z.string().min(1, "Judul wajib diisi").min(3, "Judul minimal 3 karakter"),
  description: z.string().min(1, "Deskripsi wajib diisi").min(10, "Deskripsi minimal 10 karakter"),
  categoryId: z.string().uuid("Format kategori tidak valid").optional(),
  location: z.string().min(1, "Lokasi wajib diisi"),
  imageUrl: z.string().url("Format URL tidak valid").optional(),
  content: z.string().min(1, "Konten wajib diisi").min(20, "Konten minimal 20 karakter"),
  published: z.boolean(),
  publishedAt: z.date().optional(),
  recommendations: z.array(recommendationSchema).optional(),
});

export type DestinationFormValues = z.infer<typeof destinationFormSchema>;
