"use client";

import { useEffect, useState, use, useMemo } from "react";
import dynamic from "next/dynamic";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { articleFormSchema, type ArticleFormValues } from "@/validations/article";
import { useArticleCategories } from "@/hooks/use-category";
import { usePackages } from "@/hooks/use-package";
import { useDestinations } from "@/hooks/use-destination";
import { useArticle, useUpdateArticle } from "@/hooks/use-article";
import { useUploadImage, useDeleteImage } from "@/hooks/use-upload";
import { Check, EyeOff, Globe, Upload, X, Loader2, AlertCircle, Package, MapPin } from "lucide-react";
import { MultiSelectDropdown } from "@/components/admin/multi-select-dropdown";
import type { MultiSelectOption, MultiSelectGroup } from "@/types/admin";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

// Dynamic import for markdown editor
const MDEditor = dynamic(
  () => import("@uiw/react-md-editor"),
  { ssr: false }
);

export default function EditArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const resolvedParams = use(params);
  const { data: article, isLoading } = useArticle(resolvedParams.slug);
  const { data: categories, isLoading: categoriesLoading } = useArticleCategories();
  const { data: packages = [] } = usePackages({ published: true });
  const { data: destinations = [] } = useDestinations({ published: true });
  const updateMutation = useUpdateArticle();
  const uploadMutation = useUploadImage();
  const deleteMutation = useDeleteImage();
  const [coverImagePreview, setCoverImagePreview] = useState<string>("");
  const [coverImagePath, setCoverImagePath] = useState<string>("");
  const [previousImagePath, setPreviousImagePath] = useState<string>(""); // Track old image to delete later
  const [isNewImage, setIsNewImage] = useState(false);
  const [uploadError, setUploadError] = useState<string>("");
  const [selectedRecommendations, setSelectedRecommendations] = useState<MultiSelectOption[]>([]);

  // Build recommendation groups for multiselect
  const recommendationGroups = useMemo<MultiSelectGroup[]>(() => {
    return [
      {
        label: "Paket Wisata",
        icon: Package,
        options: packages.map((pkg) => ({
          id: `Package-${pkg.id}`,
          name: pkg.title,
          type: "Package",
        })),
      },
      {
        label: "Destinasi",
        icon: MapPin,
        options: destinations.map((dest) => ({
          id: `Destination-${dest.id}`,
          name: dest.title,
          type: "Destination",
        })),
      },
    ];
  }, [packages, destinations]);

  const form = useForm<ArticleFormValues>({
    resolver: zodResolver(articleFormSchema),
    defaultValues: {
      title: "",
      description: "",
      categoryId: undefined,
      readTime: "",
      author: "",
      coverImage: undefined,
      content: "",
      published: false,
      publishedAt: undefined,
      recommendations: [],
    },
  });

  // Set form values when article data is loaded
  useEffect(() => {
    if (article) {
      form.reset({
        title: article.title,
        description: article.description,
        categoryId: article.categoryId || undefined,
        readTime: article.readTime,
        author: article.author,
        coverImage: article.coverImage || undefined,
        content: article.content,
        published: article.published,
        publishedAt: article.publishedAt || undefined,
        recommendations: article.recommendations || [],
      });

      // Load recommendations into multiselect
      if (article.recommendations && article.recommendations.length > 0) {
        const recs: MultiSelectOption[] = article.recommendations
          .filter((rec: any) => rec.sourceType === "Article") // Only show what this article recommends
          .map((rec: any) => {
            // Find the actual title from our fetched data
            let name = rec.targetId;
            if (rec.targetType === "Package") {
              const pkg = packages.find((p: any) => p.id === rec.targetId);
              name = pkg?.title || rec.targetId;
            } else if (rec.targetType === "Destination") {
              const dest = destinations.find((d: any) => d.id === rec.targetId);
              name = dest?.title || rec.targetId;
            }
            return {
              id: `${rec.targetType}-${rec.targetId}`,
              name,
              type: rec.targetType,
            };
          });
        setSelectedRecommendations(recs);
      }

      if (article.coverImage) {
        setCoverImagePreview(article.coverImage);
        setIsNewImage(false);
        setPreviousImagePath(article.coverImage); // Store original image URL
      }
    }
  }, [article, form, packages, destinations]);

  const handleSave = async (publish: boolean) => {
    const values = form.getValues();

    // Delete old image from Supabase if we replaced it with a new one
    if (isNewImage && previousImagePath && previousImagePath !== values.coverImage) {
      try {
        // Extract path from URL if it's a full URL
        const oldPath = previousImagePath.includes('/storage/v1/object/public/images/')
          ? previousImagePath.split('/storage/v1/object/public/images/')[1]
          : previousImagePath;
        await deleteMutation.mutateAsync({ path: oldPath });
      } catch (error) {
        console.error("Failed to delete old image from storage:", error);
      }
    }

    // Convert selected recommendations to the format expected by API
    const recommendations = selectedRecommendations.map((rec, index) => {
      const [type, ...idParts] = rec.id.split('-');
      const id = idParts.join('-');
      return {
        targetType: type,
        targetId: id,
        position: index,
      };
    });

    await updateMutation.mutateAsync({
      slug: resolvedParams.slug,
      data: {
        ...values,
        categoryId: values.categoryId || undefined,
        coverImage: values.coverImage || undefined,
        published: publish,
        publishedAt: publish && !article?.publishedAt ? new Date() : article?.publishedAt,
        recommendations,
      },
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadError("");

      // Show preview immediately
      const reader = new FileReader();
      reader.onloadend = () => {
        setCoverImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);

      try {
        const result = await uploadMutation.mutateAsync({
          file,
          path: "articles",
        });
        form.setValue("coverImage", result.url);
        setCoverImagePath(result.path);
        setIsNewImage(true);
      } catch (error) {
        setUploadError(error instanceof Error ? error.message : "Failed to upload image");
        setCoverImagePreview(article?.coverImage || "");
      }
    }
  };

  const handleRemoveImage = async () => {
    // Delete from Supabase if it's a newly uploaded image
    if (isNewImage && coverImagePath) {
      try {
        await deleteMutation.mutateAsync({ path: coverImagePath });
      } catch (error) {
        console.error("Failed to delete image from storage:", error);
      }
    }

    setCoverImagePreview("");
    setCoverImagePath("");
    setIsNewImage(false);
    form.setValue("coverImage", undefined);
    setUploadError("");
  };

  if (isLoading) {
    return (
      <div className="max-w-[1600px] mx-auto">
        <div className="flex gap-8">
          <div className="flex-1 min-w-0 space-y-6">
            <Skeleton className="h-12 w-3/4" />
            <Skeleton className="h-[500px] w-full" />
          </div>
          <div className="w-72 flex-shrink-0">
            <div className="max-h-[calc(100vh-8rem)] overflow-y-auto bg-card rounded-xl border border-border shadow-sm">
              <div className="p-5 border-b border-border space-y-3">
                <Skeleton className="h-4 w-24" />
                <div className="flex items-center gap-2">
                  <Skeleton className="h-6 w-6 rounded-full" />
                  <Skeleton className="h-4 w-20" />
                </div>
              </div>
              <div className="p-5 border-b border-border space-y-4">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-32 w-full" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto">
      {/* Status Banner */}
      {updateMutation.isPending && (
        <div className="mb-4 px-4 py-2 rounded-lg bg-muted/50 flex items-center gap-2 text-sm">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span className="text-muted-foreground">Menyimpan...</span>
        </div>
      )}

      {updateMutation.isSuccess && (
        <div className="mb-4 px-4 py-2 rounded-lg bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-900 flex items-center gap-2 text-sm text-green-700 dark:text-green-400">
          <Check className="w-4 h-4" />
          <span>Artikel berhasil disimpan!</span>
        </div>
      )}

      {uploadError && (
        <div className="mb-4 px-4 py-2 rounded-lg bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-900 flex items-center gap-2 text-sm text-red-700 dark:text-red-400">
          <AlertCircle className="w-4 h-4" />
          <span>{uploadError}</span>
        </div>
      )}

      <Form {...form}>
        <div className="flex gap-8">
          {/* Editor Section */}
          <div className="flex-1 min-w-0">
            {/* Title */}
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <input
                      {...field}
                      placeholder="Judul artikel..."
                      className="w-full px-0 py-4 text-3xl font-bold border-0 border-b border-border bg-transparent placeholder:text-muted-foreground/40 focus:outline-none focus:ring-0 focus:border-primary"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Markdown Editor */}
            <div className="mt-6">
              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <div data-color-mode="light">
                        <MDEditor
                          value={field.value}
                          onChange={(value) => field.onChange(value || "")}
                          height={500}
                          preview="edit"
                          hideToolbar={false}
                          visibleDragbar={false}
                          textareaProps={{
                            placeholder: "Mulai tuliskan cerita perjalananmu di Banyuwangi...",
                          }}
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Bottom Action Bar */}
            <div className="sticky bottom-0 mt-8 p-4 bg-background/95 backdrop-blur-sm border-t border-border rounded-t-xl flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                {form.watch("content").length > 0
                  ? `${form.watch("content").length} karakter`
                  : "Mulai menulis artikel..."}
              </span>
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleSave(false)}
                  disabled={updateMutation.isPending}
                >
                  {updateMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      <EyeOff className="w-4 h-4" />
                      Simpan Draft
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  onClick={() => handleSave(true)}
                  disabled={updateMutation.isPending}
                >
                  {updateMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Memproses...
                    </>
                  ) : (
                    <>
                      <Globe className="w-4 h-4" />
                      {article?.published ? "Update Artikel" : "Publikasikan"}
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="w-72 flex-shrink-0">
            <div className="max-h-[calc(100vh-8rem)] overflow-y-auto bg-card rounded-xl border border-border shadow-sm">
              {/* Publish Panel */}
              <div className="p-5 border-b border-border">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                  Status Publikasi
                </h3>
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/50">
                  <Badge variant={form.watch("published") ? "default" : "secondary"} className="w-2 h-2 rounded-full p-0" />
                  <span className="text-sm text-muted-foreground">
                    {form.watch("published") ? "Terpublikasi" : "Draft"}
                  </span>
                </div>
              </div>

              {/* Article Details */}
              <div className="p-5 border-b border-border">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4">
                  Detail Artikel
                </h3>

                <div className="space-y-4">
                  {/* Description */}
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">Deskripsi</FormLabel>
                        <FormControl>
                          <Textarea
                            {...field}
                            rows={2}
                            placeholder="Deskripsi singkat..."
                            className="text-sm resize-none"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Category */}
                  <FormField
                    control={form.control}
                    name="categoryId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">Kategori</FormLabel>
                        <Select
                          value={field.value || ""}
                          onValueChange={field.onChange}
                          disabled={categoriesLoading}
                        >
                          <FormControl>
                            <SelectTrigger className="text-sm">
                              <SelectValue placeholder="Pilih kategori..." />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {categories?.map((cat) => (
                              <SelectItem key={cat.id} value={cat.id}>
                                {cat.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Read Time */}
                  <FormField
                    control={form.control}
                    name="readTime"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">Waktu Baca</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder="Contoh: 5 menit"
                            className="text-sm"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Author */}
                  <FormField
                    control={form.control}
                    name="author"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">Penulis</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder="Nama penulis..."
                            className="text-sm"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Cover Image */}
                  <FormField
                    control={form.control}
                    name="coverImage"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">Gambar Sampul</FormLabel>
                        <FormControl>
                          {!coverImagePreview ? (
                            <label className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${uploadError ? "border-red-300 hover:bg-red-50/50 dark:border-red-900 dark:hover:bg-red-950/50" : "border-border hover:bg-muted/50"}`}>
                              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                {uploadMutation.isPending ? (
                                  <Loader2 className="w-6 h-6 text-muted-foreground mb-2 animate-spin" />
                                ) : (
                                  <Upload className="w-6 h-6 text-muted-foreground mb-2" />
                                )}
                                <p className="text-xs text-muted-foreground">
                                  <span className="font-medium">
                                    {uploadMutation.isPending ? "Mengupload..." : "Klik untuk upload"}
                                  </span>
                                </p>
                                <p className="text-xs text-muted-foreground/60 mt-1">
                                  PNG, JPG hingga 5MB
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
                            <div className="relative rounded-lg overflow-hidden border border-border">
                              <img
                                src={coverImagePreview}
                                alt="Preview"
                                className="w-full h-32 object-cover"
                              />
                              <Button
                                type="button"
                                variant="secondary"
                                size="icon"
                                onClick={handleRemoveImage}
                                disabled={deleteMutation.isPending}
                                className="absolute top-2 right-2 h-7 w-7 rounded-full bg-white/90 hover:bg-white shadow-md"
                              >
                                {deleteMutation.isPending ? (
                                  <Loader2 className="w-4 h-4 animate-spin text-gray-600" />
                                ) : (
                                  <X className="w-4 h-4 text-gray-700" />
                                )}
                              </Button>
                            </div>
                          )}
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Recommendations */}
                  <div>
                    <label className="text-xs font-medium">Rekomendasi</label>
                    <p className="text-[10px] text-muted-foreground mb-2">Pilih paket wisata dan destinasi yang direkomendasikan</p>
                    <MultiSelectDropdown
                      groups={recommendationGroups}
                      selected={selectedRecommendations}
                      onChange={setSelectedRecommendations}
                      placeholder="Pilih rekomendasi..."
                      className="mt-2"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Form>
    </div>
  );
}
