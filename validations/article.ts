import { z } from "zod";

const recommendationSchema = z.object({
  sourceType: z.string(),
  sourceId: z.string().uuid(),
  position: z.number().optional(),
});

export const articleFormSchema = z.object({
  title: z.string().min(1, "Judul wajib diisi").min(3, "Judul minimal 3 karakter"),
  description: z.string().min(1, "Deskripsi wajib diisi").min(10, "Deskripsi minimal 10 karakter"),
  categoryId: z.string().uuid("Format kategori tidak valid").nullable().optional(),
  readTime: z.string().min(1, "Waktu baca wajib diisi"),
  author: z.string().min(1, "Penulis wajib diisi"),
  coverImage: z.string().url("Format URL tidak valid").nullable().optional(),
  content: z.string().min(1, "Konten wajib diisi").min(20, "Konten minimal 20 karakter"),
  published: z.boolean(),
  publishedAt: z.date().nullable().optional(),
  recommendations: z.array(recommendationSchema).optional(),
});

export type ArticleFormValues = z.infer<typeof articleFormSchema>;
