"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { testimonialFormSchema, type TestimonialFormValues } from "@/validations/testimonial";
import { useTestimonial, useUpdateTestimonial } from "@/hooks/use-testimonial";
import { useUploadImage, useDeleteImage } from "@/hooks/use-upload";
import { Upload, X, Loader2, AlertCircle, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Star } from "lucide-react";

export default function EditTestimonialPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const { data: testimonial, isLoading } = useTestimonial(id);
  const updateMutation = useUpdateTestimonial();
  const uploadMutation = useUploadImage();
  const deleteMutation = useDeleteImage();
  const [avatarPreview, setAvatarPreview] = useState<string>("");
  const [avatarPath, setAvatarPath] = useState<string>("");
  const [uploadError, setUploadError] = useState<string>("");

  const form = useForm<TestimonialFormValues>({
    resolver: zodResolver(testimonialFormSchema),
    defaultValues: {
      name: "",
      avatar: null,
      rating: 5,
      comment: "",
      position: null,
    },
  });

  // Load testimonial data
  useEffect(() => {
    if (testimonial) {
      form.reset({
        name: testimonial.name,
        avatar: testimonial.avatar,
        rating: testimonial.rating,
        comment: testimonial.comment,
        position: testimonial.position,
      });
      if (testimonial.avatar) {
        setAvatarPreview(testimonial.avatar);
      }
    }
  }, [testimonial, form]);

  const handleSave = async () => {
    const values = form.getValues();

    await updateMutation.mutateAsync({
      id,
      data: {
        ...values,
        avatar: values.avatar || undefined,
        position: values.position || undefined,
      },
    });

    router.push("/admin/testimonials");
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadError("");

      // Show preview immediately
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);

      try {
        const result = await uploadMutation.mutateAsync({
          file,
          path: "testimonials",
        });
        form.setValue("avatar", result.url);
        setAvatarPath(result.path);
      } catch (error) {
        setUploadError(error instanceof Error ? error.message : "Failed to upload image");
        setAvatarPreview("");
      }
    }
  };

  const handleRemoveImage = async () => {
    // Delete from Supabase if we have a path
    if (avatarPath) {
      try {
        await deleteMutation.mutateAsync({ path: avatarPath });
      } catch (error) {
        console.error("Failed to delete image from storage:", error);
      }
    }

    setAvatarPreview("");
    setAvatarPath("");
    form.setValue("avatar", null);
    setUploadError("");
  };

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!testimonial) {
    return (
      <div className="max-w-3xl mx-auto flex items-center justify-center min-h-[400px]">
        <p className="text-muted-foreground">Testimoni tidak ditemukan</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground mb-1">Edit Testimoni</h1>
        <p className="text-sm text-muted-foreground">
          Edit testimoni dari {testimonial.name}
        </p>
      </div>

      {/* Status Banner */}
      {updateMutation.isPending && (
        <div className="mb-4 px-4 py-2 rounded-lg bg-muted/50 flex items-center gap-2 text-sm">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span className="text-muted-foreground">Menyimpan...</span>
        </div>
      )}

      {uploadError && (
        <div className="mb-4 px-4 py-2 rounded-lg bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-900 flex items-center gap-2 text-sm text-red-700 dark:text-red-400">
          <AlertCircle className="w-4 h-4" />
          <span>{uploadError}</span>
        </div>
      )}

      <Form {...form}>
        <div className="bg-card rounded-xl border border-border shadow-sm">
          <div className="p-6 space-y-6">
            {/* Avatar Upload */}
            <div className="flex justify-center">
              <FormField
                control={form.control}
                name="avatar"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs">Foto Profil</FormLabel>
                    <FormControl>
                      {!avatarPreview ? (
                        <label className="flex flex-col items-center justify-center w-32 h-32 border-2 border-dashed rounded-full cursor-pointer transition-colors border-border hover:bg-muted/50">
                          <div className="flex flex-col items-center justify-center">
                            {uploadMutation.isPending ? (
                              <Loader2 className="w-8 h-8 text-muted-foreground animate-spin" />
                            ) : (
                              <User className="w-8 h-8 text-muted-foreground mb-1" />
                            )}
                            <p className="text-xs text-muted-foreground text-center mt-1">
                              {uploadMutation.isPending ? "Mengupload..." : "Upload"}
                            </p>
                          </div>
                          <input
                            type="file"
                            accept="image/png, image/jpeg, image/jpg"
                            onChange={handleImageUpload}
                            disabled={uploadMutation.isPending}
                            className="hidden"
                          />
                        </label>
                      ) : (
                        <div className="relative w-32 h-32 rounded-full overflow-hidden border-2 border-border">
                          <img
                            src={avatarPreview}
                            alt="Preview"
                            className="w-full h-full object-cover"
                          />
                          <Button
                            type="button"
                            variant="secondary"
                            size="icon"
                            onClick={handleRemoveImage}
                            disabled={deleteMutation.isPending}
                            className="absolute top-1 right-1 h-6 w-6 rounded-full bg-white/90 hover:bg-white shadow-md"
                          >
                            {deleteMutation.isPending ? (
                              <Loader2 className="w-3 h-3 animate-spin text-gray-600" />
                            ) : (
                              <X className="w-3 h-3 text-gray-700" />
                            )}
                          </Button>
                        </div>
                      )}
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Name */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nama</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="Nama lengkap..."
                      className="text-sm"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Position */}
            <FormField
              control={form.control}
              name="position"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Posisi / Jabatan (Opsional)</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      value={field.value || ""}
                      placeholder="Contoh: CEO, Traveler, dll..."
                      className="text-sm"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Rating */}
            <FormField
              control={form.control}
              name="rating"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Rating</FormLabel>
                  <FormControl>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => form.setValue("rating", star)}
                          className="transition-transform hover:scale-110"
                        >
                          <Star
                            className={`w-6 h-6 ${
                              star <= field.value
                                ? "fill-yellow-400 text-yellow-400"
                                : "text-muted-foreground/30"
                            }`}
                          />
                        </button>
                      ))}
                      <span className="text-sm text-muted-foreground ml-2">
                        {field.value} / 5
                      </span>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Comment */}
            <FormField
              control={form.control}
              name="comment"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Komentar</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      rows={5}
                      placeholder="Apa kata mereka tentang pengalaman di Banyuwangi..."
                      className="text-sm resize-none"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* Action Bar */}
          <div className="px-6 py-4 bg-muted/30 border-t border-border rounded-b-xl flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={updateMutation.isPending}
            >
              Batal
            </Button>
            <Button
              type="button"
              onClick={handleSave}
              disabled={updateMutation.isPending}
            >
              {updateMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                "Simpan Perubahan"
              )}
            </Button>
          </div>
        </div>
      </Form>
    </div>
  );
}
