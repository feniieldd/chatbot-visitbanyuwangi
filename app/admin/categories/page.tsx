"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  articleCategoryFormSchema,
  destinationCategoryFormSchema,
  packageCategoryFormSchema,
  galleryCategoryFormSchema,
  type ArticleCategoryFormValues,
  type DestinationCategoryFormValues,
  type PackageCategoryFormValues,
  type GalleryCategoryFormValues,
} from "@/validations/category";
import {
  Plus,
  Search,
  Tag,
  Mountain,
  Package,
  ImageIcon,
  Upload,
  X,
  Loader2,
  MoreVertical,
  Pencil,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  useArticleCategories,
  useDestinationCategories,
  usePackageCategories,
  useGalleryCategories,
  useCreateArticleCategory,
  useCreateDestinationCategory,
  useCreatePackageCategory,
  useCreateGalleryCategory,
  useUpdateArticleCategory,
  useUpdateDestinationCategory,
  useUpdatePackageCategory,
  useUpdateGalleryCategory,
  useDeleteArticleCategory,
  useDeleteDestinationCategory,
  useDeletePackageCategory,
  useDeleteGalleryCategory,
} from "@/hooks/use-category";
import { useUploadImage, useDeleteImage } from "@/hooks/use-upload";

type CategoryType = "articles" | "destinations" | "packages" | "gallery";

const categoryTabs = [
  { id: "articles" as const, label: "Artikel", icon: Tag },
  { id: "destinations" as const, label: "Destinasi", icon: Mountain },
  { id: "packages" as const, label: "Paket Wisata", icon: Package },
  { id: "gallery" as const, label: "Galeri", icon: ImageIcon },
];

// Hooks mapping
const hooksMap = {
  articles: useArticleCategories,
  destinations: useDestinationCategories,
  packages: usePackageCategories,
  gallery: useGalleryCategories,
};

export default function CategoriesListPage() {
  const [activeTab, setActiveTab] = useState<CategoryType>("articles");
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryDialog, setCategoryDialog] = useState<{
    open: boolean;
    mode: "create" | "edit";
    category?: any;
  }>({ open: false, mode: "create" });

  // Delete mutations
  const deleteArticleCategory = useDeleteArticleCategory();
  const deleteDestinationCategory = useDeleteDestinationCategory();
  const deletePackageCategory = useDeletePackageCategory();
  const deleteGalleryCategory = useDeleteGalleryCategory();
  const [deleteCategory, setDeleteCategory] = useState<{ slug?: string; id?: string; name: string; type: CategoryType } | null>(null);

  // Get the hook for current tab
  const useCategories = hooksMap[activeTab];
  const { data: categories, isLoading } = useCategories();

  // Filter categories based on search
  const filteredCategories = categories?.filter((cat) =>
    cat.name.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const handleDelete = () => {
    if (deleteCategory) {
      switch (deleteCategory.type) {
        case "articles":
          deleteArticleCategory.mutate(deleteCategory.slug!);
          break;
        case "destinations":
          deleteDestinationCategory.mutate(deleteCategory.slug!);
          break;
        case "packages":
          deletePackageCategory.mutate(deleteCategory.slug!);
          break;
        case "gallery":
          deleteGalleryCategory.mutate(deleteCategory.id!);
          break;
      }
      setDeleteCategory(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      {/* Page Actions */}
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-muted-foreground">
          {filteredCategories.length} {filteredCategories.length === 1 ? "kategori" : "kategori"} total
        </p>
        <Button onClick={() => setCategoryDialog({ open: true, mode: "create" })} className="gap-2">
          <Plus className="w-4 h-4" />
          Kategori Baru
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 mb-6 overflow-x-auto">
        {categoryTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setSearchQuery("");
              }}
              className={`
                flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg transition-all whitespace-nowrap
                ${isActive
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                }
              `}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Cari kategori ${categoryTabs.find((t) => t.id === activeTab)?.label.toLowerCase()}...`}
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-border bg-card focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className="grid gap-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-card rounded-xl border border-border p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 flex-1">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                </div>
                <Skeleton className="h-9 w-9 rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid gap-3">
          {filteredCategories.length === 0 ? (
            <div className="text-center py-16">
              <Tag className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Tidak ada kategori ditemukan
              </h3>
              <p className="text-sm text-muted-foreground">
                {searchQuery
                  ? "Coba sesuaikan pencarian Anda"
                  : "Mulai dengan membuat kategori pertama Anda"}
              </p>
            </div>
          ) : (
            filteredCategories.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                type={activeTab}
                onEdit={() => setCategoryDialog({ open: true, mode: "edit", category })}
                onDelete={() => setDeleteCategory(
                  activeTab === "gallery"
                    ? { id: category.id, name: category.name, type: activeTab }
                    : { slug: category.slug, name: category.name, type: activeTab }
                )}
              />
            ))
          )}
        </div>
      )}

      {/* Category Form Dialog */}
      <CategoryFormDialog
        open={categoryDialog.open}
        onOpenChange={(open) => setCategoryDialog({ ...categoryDialog, open })}
        mode={categoryDialog.mode}
        category={categoryDialog.category}
        type={activeTab}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteCategory} onOpenChange={(open) => !open && setDeleteCategory(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Kategori?</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus kategori "{deleteCategory?.name}"? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function CategoryCard({
  category,
  type,
  onEdit,
  onDelete,
}: {
  category: any;
  type: CategoryType;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [showActions, setShowActions] = useState(false);

  const hasDescription = category.description;
  const hasImageUrl = category.imageUrl;

  return (
    <div className="group bg-card rounded-xl border border-border shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between p-5">
        {/* Category Info */}
        <div className="flex items-center gap-4 flex-1 min-w-0">
          {/* Icon or Image */}
          {hasImageUrl ? (
            <div className="h-10 w-10 rounded-full flex-shrink-0 overflow-hidden">
              <img
                src={category.imageUrl}
                alt={category.name}
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className={`
              h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0
              ${type === "articles"
                ? "bg-primary/10"
                : type === "destinations"
                ? "bg-emerald-500/10"
                : type === "packages"
                ? "bg-blue-500/10"
                : "bg-orange-500/10"
              }
            `}>
              <Tag className={`
                w-5 h-5
                ${type === "articles"
                  ? "text-primary"
                  : type === "destinations"
                  ? "text-emerald-500"
                  : type === "packages"
                  ? "text-blue-500"
                  : "text-orange-500"
                }
              `} />
            </div>
          )}

          {/* Name & Description */}
          <div className="flex-1 min-w-0">
            <h3 className="text-base font-semibold text-foreground mb-0.5 truncate">
              {category.name}
            </h3>
            {hasDescription && (
              <p className="text-xs text-muted-foreground line-clamp-1">
                {category.description}
              </p>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="relative flex-shrink-0">
          <button
            onClick={() => setShowActions(!showActions)}
            className="p-2 rounded-lg hover:bg-muted transition-colors"
          >
            <MoreVertical className="w-4 h-4 text-muted-foreground" />
          </button>

          {showActions && (
            <div className="absolute right-0 top-full mt-1 w-48 bg-card rounded-lg border border-border shadow-lg z-10">
              <div className="p-1">
                <button
                  onClick={() => {
                    setShowActions(false);
                    onEdit();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-foreground hover:bg-muted rounded-md transition-colors"
                >
                  <Pencil className="w-4 h-4" />
                  Edit
                </button>
                <button
                  onClick={() => {
                    setShowActions(false);
                    onDelete();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-destructive hover:bg-destructive/10 rounded-md transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Category Form Dialog Component
function CategoryFormDialog({
  open,
  onOpenChange,
  mode,
  category,
  type,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  category?: any;
  type: CategoryType;
}) {
  const [imagePreview, setImagePreview] = useState<string>("");
  const [imagePath, setImagePath] = useState<string>("");
  const [previousImagePath, setPreviousImagePath] = useState<string>("");
  const [isNewImage, setIsNewImage] = useState(false);
  const uploadMutation = useUploadImage();
  const deleteMutation = useDeleteImage();

  // Get the correct schema and mutations based on type
  const getSchemaAndMutations = () => {
    switch (type) {
      case "articles":
        return {
          schema: articleCategoryFormSchema,
          create: useCreateArticleCategory(),
          update: useUpdateArticleCategory(),
        };
      case "destinations":
        return {
          schema: destinationCategoryFormSchema,
          create: useCreateDestinationCategory(),
          update: useUpdateDestinationCategory(),
        };
      case "packages":
        return {
          schema: packageCategoryFormSchema,
          create: useCreatePackageCategory(),
          update: useUpdatePackageCategory(),
        };
      case "gallery":
        return {
          schema: galleryCategoryFormSchema,
          create: useCreateGalleryCategory(),
          update: useUpdateGalleryCategory(),
        };
    }
  };

  const { schema, create, update } = getSchemaAndMutations();

  const form = useForm<any>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      description: null,
      imageUrl: null,
    },
  });

  // Reset form when mode/category/type changes
  useEffect(() => {
    if (mode === "edit" && category) {
      form.reset({
        name: category.name,
        description: category.description || null,
        imageUrl: category.imageUrl || null,
      });
      if (category.imageUrl) {
        setImagePreview(category.imageUrl);
        setPreviousImagePath(category.imageUrl);
        setIsNewImage(false);
      }
    } else {
      form.reset({
        name: "",
        description: null,
        imageUrl: null,
      });
      setImagePreview("");
      setImagePath("");
      setPreviousImagePath("");
      setIsNewImage(false);
    }
  }, [mode, category, type, form]);

  const hasExtraFields = type === "destinations" || type === "packages";

  const handleSubmit = async (values: any) => {
    if (mode === "create") {
      if (hasExtraFields) {
        await (create as any).mutateAsync({
          name: values.name,
          description: values.description || undefined,
          imageUrl: values.imageUrl || undefined,
        });
      } else {
        await (create as any).mutateAsync(values.name);
      }
    } else {
      // Handle edit mode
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

      if (hasExtraFields) {
        await (update as any).mutateAsync({
          slug: category.slug,
          data: {
            name: values.name,
            description: values.description || undefined,
            imageUrl: values.imageUrl || undefined,
          },
        });
      } else {
        await (update as any).mutateAsync({
          slug: category.slug,
          name: values.name,
        });
      }
    }
    onOpenChange(false);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);

      try {
        const result = await uploadMutation.mutateAsync({
          file,
          path: `${type}-categories`,
        });
        form.setValue("imageUrl", result.url);
        setImagePath(result.path);
        setIsNewImage(true);
      } catch (error) {
        console.error("Failed to upload image:", error);
        setImagePreview(category?.imageUrl || "");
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
  };

  const isPending = create.isPending || update.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Kategori Baru" : "Edit Kategori"}
          </DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? `Tambah kategori baru untuk ${categoryTabs.find((t) => t.id === type)?.label.toLowerCase()}`
              : "Edit detail kategori"}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            {/* Name */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nama</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Nama kategori" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Description - for destinations and packages */}
            {hasExtraFields && (
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Deskripsi (Opsional)</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        value={field.value || ""}
                        onChange={(e) => field.onChange(e.target.value || null)}
                        rows={2}
                        placeholder="Deskripsi singkat kategori"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {/* Image - for destinations and packages */}
            {hasExtraFields && (
              <FormField
                control={form.control}
                name="imageUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Gambar (Opsional)</FormLabel>
                    <FormControl>
                      {!imagePreview ? (
                        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors">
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
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isPending}
              >
                Batal
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                {mode === "create" ? "Buat" : "Simpan"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
