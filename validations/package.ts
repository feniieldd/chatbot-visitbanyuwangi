import { z } from "zod";

export const packageFormSchema = z.object({
  title: z.string().min(1, "Judul wajib diisi").min(3, "Judul minimal 3 karakter"),
  description: z.string().min(1, "Deskripsi wajib diisi").min(10, "Deskripsi minimal 10 karakter"),
  categoryId: z.string().uuid("Format kategori tidak valid").nullable().optional(),
  duration: z.string().min(1, "Durasi wajib diisi"),
  price: z.number().min(0, "Harga tidak boleh negatif"),
  priceDisplay: z.string().nullable().optional(),
  imageUrl: z.union([
    z.string().url("Format URL tidak valid"),
    z.literal(""),
    z.null()
  ]).optional(),
  content: z.string().min(1, "Konten wajib diisi").min(20, "Konten minimal 20 karakter"),
  sortOrder: z.number().int(),
  published: z.boolean(),
  publishedAt: z.date().nullable().optional(),
  recommendations: z.array(z.object({
    sourceType: z.string(),
    sourceId: z.string().uuid(),
    position: z.number().optional(),
  })).optional(),
});

export type PackageFormValues = z.infer<typeof packageFormSchema>;
