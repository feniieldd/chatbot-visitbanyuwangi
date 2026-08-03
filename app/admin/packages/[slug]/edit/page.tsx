"use client";

import { useEffect, useState, use, useMemo } from "react";
import dynamic from "next/dynamic";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { packageFormSchema, type PackageFormValues } from "@/validations/package";
import { usePackageCategories } from "@/hooks/use-category";
import { usePackages } from "@/hooks/use-package";
import { usePackage, useUpdatePackage } from "@/hooks/use-package";
import { useUploadImage, useDeleteImage } from "@/hooks/use-upload";
import { Check, EyeOff, Globe, Upload, X, Loader2, AlertCircle, Clock, DollarSign, ImageIcon, Package, ArrowUpDown } from "lucide-react";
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

export default function EditPackagePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const resolvedParams = use(params);
  const { data: pkg, isLoading } = usePackage(resolvedParams.slug);
  const { data: categories, isLoading: categoriesLoading } = usePackageCategories();
  const { data: allPackages = [] } = usePackages({ published: true });
  const updateMutation = useUpdatePackage();
  const uploadMutation = useUploadImage();
  const deleteMutation = useDeleteImage();
  const [imagePreview, setImagePreview] = useState<string>("");
  const [imagePath, setImagePath] = useState<string>("");
  const [previousImagePath, setPreviousImagePath] = useState<string>("");
  const [isNewImage, setIsNewImage] = useState(false);
  const [uploadError, setUploadError] = useState<string>("");
  const [selectedRecommendations, setSelectedRecommendations] = useState<MultiSelectOption[]>([]);

  // Build recommendation groups for multiselect (other packages, excluding current)
  const recommendationGroups = useMemo<MultiSelectGroup[]>(() => {
    return [
      {
        label: "Paket Wisata Lainnya",
        icon: Package,
        options: allPackages.filter(p => p.slug !== resolvedParams.slug).map((pkg) => ({
          id: `Package-${pkg.id}`,
          name: pkg.title,
          type: "Package",
        })),
      },
    ];
  }, [allPackages, resolvedParams.slug]);

  const form = useForm<PackageFormValues>({
    resolver: zodResolver(packageFormSchema),
    defaultValues: {
      title: "",
      description: "",
      categoryId: null,
      duration: "",
      price: 0,
      priceDisplay: null,
      imageUrl: null,
      content: "",
      sortOrder: 0,
      published: false,
      publishedAt: null,
      recommendations: [],
    },
  });

  // Set form values when package data is loaded
  useEffect(() => {
    if (pkg) {
      form.reset({
        title: pkg.title,
        description: pkg.description,
        categoryId: pkg.categoryId || null,
        duration: pkg.duration,
        price: pkg.price,
        priceDisplay: pkg.priceDisplay || null,
        imageUrl: pkg.imageUrl || null,
        content: pkg.content,
        sortOrder: pkg.sortOrder || 0,
        published: pkg.published,
        publishedAt: pkg.publishedAt || null,
        recommendations: pkg.recommendations || [],
      });

      // Load recommendations into multiselect
      if (pkg.recommendations && pkg.recommendations.length > 0) {
        const recs: MultiSelectOption[] = pkg.recommendations
          .filter((rec: any) => rec.sourceType === "Package" && rec.targetType === "Package") // Only Package → Package recommendations
          .map((rec: any) => {
            // Find the actual title from our fetched data
            const targetPkg = allPackages.find((p: any) => p.id === rec.targetId);
            return {
              id: `${rec.targetType}-${rec.targetId}`,
              name: targetPkg?.title || rec.targetId,
              type: rec.targetType,
            };
          });
        setSelectedRecommendations(recs);
      }

      if (pkg.imageUrl) {
        setImagePreview(pkg.imageUrl);
        setIsNewImage(false);
        setPreviousImagePath(pkg.imageUrl);
      }
    }
  }, [pkg, form, allPackages]);

  const handleSave = async (publish: boolean) => {
    const values = form.getValues();

    // Delete old image from Supabase if we replaced it with a new one
    if (isNewImage && previousImagePath && previousImagePath !== values.imageUrl) {
      try {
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
        imageUrl: values.imageUrl || undefined,
        priceDisplay: values.priceDisplay || undefined,
        published: publish,
        publishedAt: publish && !pkg?.publishedAt ? new Date() : pkg?.publishedAt,
        recommendations,
      },
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadError("");

      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);

      try {
        const result = await uploadMutation.mutateAsync({
          file,
          path: "packages",
        });
        form.setValue("imageUrl", result.url);
        setImagePath(result.path);
        setIsNewImage(true);
      } catch (error) {
        setUploadError(error instanceof Error ? error.message : "Failed to upload image");
        setImagePreview(pkg?.imageUrl || "");
      }
    }
  };

  const handleRemoveImage = async () => {
    if (isNewImage && imagePath) {
      try {
        await deleteMutation.mutateAsync({ path: imagePath });
      } catch (error) {
        console.error("Failed to delete image from storage:", error);
      }
    }

    setImagePreview("");
    setImagePath("");
    setIsNewImage(false);
    form.setValue("imageUrl", null);
    setUploadError("");
  };

  const formatPrice = (price: number): string => {
    return new Intl.NumberFormat("id-ID").format(price);
  };

  if (isLoading) {
    return (
      <div className="max-w-[1600px] mx-auto">
        <div className="flex gap-8">
          <div className="flex-1 min-w-0 space-y-6">
            <Skeleton className="h-16 w-3/4 mb-6" />
            <Skeleton className="h-[500px] w-full" />
          </div>
          <div className="w-72 flex-shrink-0">
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto">
      {updateMutation.isPending && (
        <div className="mb-4 px-4 py-2 rounded-lg bg-muted/50 flex items-center gap-2 text-sm">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span className="text-muted-foreground">Menyimpan...</span>
        </div>
      )}

      {updateMutation.isSuccess && (
        <div className="mb-4 px-4 py-2 rounded-lg bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-900 flex items-center gap-2 text-sm text-green-700 dark:text-green-400">
          <Check className="w-4 h-4" />
          <span>Paket berhasil disimpan!</span>
        </div>
      )}

      {uploadError && (
        <div className="mb-4 px-4 py-2 rounded-lg bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-900 flex items-center gap-2 text-sm text-red-700 dark:text-red-400">
          <AlertCircle className="w-4 h-4" />
          <span>{uploadError}</span>
        </div>
      )}

      <Form {...form}>
        <form onSubmit={(e) => { e.preventDefault(); }} className="flex gap-8">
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
                      placeholder="Judul paket wisata..."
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
                            placeholder: "Mulai tuliskan detail paket wisata, itinerary, dan lainnya...",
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
                  : "Mulai menulis konten..."}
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
                      {pkg?.published ? "Update Paket" : "Publikasikan"}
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

              {/* Package Details */}
              <div className="p-5 border-b border-border">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4">
                  Detail Paket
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

                  {/* Duration */}
                  <FormField
                    control={form.control}
                    name="duration"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" />
                          Durasi
                        </FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder="Contoh: 1 Hari, 2 Hari 1 Malam"
                            className="text-sm"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Price */}
                  <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs flex items-center gap-1.5">
                          <DollarSign className="w-3.5 h-3.5" />
                          Harga (Rp)
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            {...field}
                            onChange={(e) => field.onChange(Number(e.target.value) || 0)}
                            placeholder="Contoh: 350000"
                            className="text-sm"
                          />
                        </FormControl>
                        {field.value > 0 && (
                          <p className="text-xs text-muted-foreground">
                            Rp {formatPrice(field.value)}
                          </p>
                        )}
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Price Display */}
                  <FormField
                    control={form.control}
                    name="priceDisplay"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">Tampilan Harga (Opsional)</FormLabel>
                        <FormControl>
                          <Input
                            value={field.value || ""}
                            onChange={(e) => field.onChange(e.target.value || null)}
                            placeholder="Contoh: Mulai dari Rp 350.000"
                            className="text-sm"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Sort Order */}
                  <FormField
                    control={form.control}
                    name="sortOrder"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs flex items-center gap-1.5">
                          <ArrowUpDown className="w-3.5 h-3.5" />
                          Urutan Tampilan
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            {...field}
                            onChange={(e) => field.onChange(Number(e.target.value) || 0)}
                            placeholder="0"
                            className="text-sm"
                          />
                        </FormControl>
                        <p className="text-[10px] text-muted-foreground">
                          Angka lebih kecil akan tampil lebih dulu
                        </p>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Image */}
                  <FormField
                    control={form.control}
                    name="imageUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs flex items-center gap-1.5">
                          <ImageIcon className="w-3.5 h-3.5" />
                          Gambar Utama
                        </FormLabel>
                        <FormControl>
                          {!imagePreview ? (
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
                                src={imagePreview}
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
                    <p className="text-[10px] text-muted-foreground mb-2">Pilih paket wisata lainnya yang direkomendasikan</p>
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
        </form>
      </Form>
    </div>
  );
}
