import { z } from "zod";

export const testimonialFormSchema = z.object({
  name: z.string().min(1, "Nama wajib diisi").min(2, "Nama minimal 2 karakter"),
  avatar: z.string().url("Format URL tidak valid").nullable().optional(),
  rating: z.number().int().min(1, "Rating minimal 1").max(5, "Rating maksimal 5"),
  comment: z.string().min(1, "Komentar wajib diisi").min(10, "Komentar minimal 10 karakter"),
  position: z.string().nullable().optional(),
});

export type TestimonialFormValues = z.infer<typeof testimonialFormSchema>;
