"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { galleryItemFormSchema, type GalleryItemFormValues } from "@/validations/gallery";
import {
  useGalleryItems,
  useReorderGalleryItems,
  useCreateGalleryItem,
  useUpdateGalleryItem,
  useDeleteGalleryItem,
} from "@/hooks/use-gallery";
import { useGalleryCategories } from "@/hooks/use-category";
import { useUploadImage, useDeleteImage } from "@/hooks/use-upload";
import type { GalleryItemsFilters } from "@/services/gallery.service";
import {
  Plus,
  Search,
  Image as ImageIcon,
  MoreVertical,
  Pencil,
  Trash2,
  Hash,
  Loader2,
  Info,
  GripVertical,
  Upload,
  X,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

export default function GalleryListPage() {
  const [filters, setFilters] = useState<GalleryItemsFilters>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [isReordering, setIsReordering] = useState(false);

  // Dialog state
  const [galleryDialog, setGalleryDialog] = useState<{
    open: boolean;
    mode: "create" | "edit";
    item?: any;
  }>({ open: false, mode: "create" });

  // Delete mutation
  const deleteMutation = useDeleteGalleryItem();
  const [deleteItem, setDeleteItem] = useState<{ id: string; title: string | null } | null>(null);

  // Fetch gallery items with filters
  const { data: items, isLoading } = useGalleryItems(
    Object.keys(filters).length > 0 ? filters : undefined
  );

  // Fetch categories for dropdown
  const { data: categories } = useGalleryCategories();

  // Reorder mutation
  const reorderMutation = useReorderGalleryItems();

  // Update filters
  useEffect(() => {
    const newFilters: GalleryItemsFilters = {};

    if (searchQuery.trim()) {
      newFilters.search = searchQuery.trim();
    }

    if (selectedCategory !== "all") {
      newFilters.categoryId = selectedCategory;
    }

    setFilters(newFilters);
  }, [searchQuery, selectedCategory]);

  // DnD sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    // Don't allow reordering when filters are active
    if (searchQuery || selectedCategory !== "all") return;

    if (!items) return;

    const oldIndex = items.findIndex((item) => item.id === active.id);
    const newIndex = items.findIndex((item) => item.id === over.id);

    const newItems = arrayMove(items, oldIndex, newIndex);
    setIsReordering(true);

    // Call reorder mutation with updated order
    const reorderData = newItems.map((item, index) => ({
      id: item.id,
      order: index,
    }));

    try {
      await reorderMutation.mutateAsync(reorderData);
    } finally {
      setIsReordering(false);
    }
  };

  const canReorder = !searchQuery && selectedCategory === "all";

  // Use items when searching/filtering, otherwise use items for reorder
  const displayItems = items || [];

  const handleDelete = () => {
    if (deleteItem) {
      deleteMutation.mutate(deleteItem.id);
      setDeleteItem(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* Page Actions */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <p className="text-sm text-muted-foreground">
            {displayItems.length} {displayItems.length === 1 ? "item" : "item"} galeri
          </p>
          {canReorder && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Info className="w-3.5 h-3.5" />
              <span>Drag untuk mengubah urutan</span>
            </div>
          )}
        </div>
        <Button onClick={() => setGalleryDialog({ open: true, mode: "create" })} className="gap-2">
          <Plus className="w-4 h-4" />
          Tambah Item
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        {/* Search Bar */}
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari item galeri..."
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-border bg-card focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        {/* Category Dropdown */}
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="min-w-[180px]">
            <SelectValue placeholder="Semua Kategori" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Kategori</SelectItem>
            {categories?.map((cat) => (
              <SelectItem key={cat.id} value={cat.id}>
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-card rounded-xl border border-border overflow-hidden">
              <Skeleton className="w-full h-48" />
              <div className="p-4 space-y-2">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={displayItems.map((item) => item.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {displayItems.length === 0 ? (
                <div className="col-span-full text-center py-16">
                  <ImageIcon className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    Tidak ada item galeri ditemukan
                  </h3>
                  <p className="text-sm text-muted-foreground mb-6">
                    {searchQuery || selectedCategory !== "all"
                      ? "Coba sesuaikan filter Anda"
                      : "Mulai dengan menambahkan item galeri pertama Anda"}
                  </p>
                </div>
              ) : (
                displayItems.map((item) => (
                  <SortableGalleryCard
                    key={item.id}
                    item={item}
                    isDragDisabled={!canReorder}
                    onEdit={() => setGalleryDialog({ open: true, mode: "edit", item })}
                    onDelete={() => setDeleteItem({ id: item.id, title: item.title })}
                  />
                ))
              )}
            </div>
          </SortableContext>
        </DndContext>
      )}

      {/* Reordering Indicator */}
      {isReordering && (
        <div className="fixed bottom-4 right-4 flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg shadow-lg">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span className="text-sm">Menyimpan urutan...</span>
        </div>
      )}

      {/* Gallery Item Form Dialog */}
      <GalleryItemFormDialog
        open={galleryDialog.open}
        onOpenChange={(open) => setGalleryDialog({ ...galleryDialog, open })}
        mode={galleryDialog.mode}
        item={galleryDialog.item}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteItem} onOpenChange={(open) => !open && setDeleteItem(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Item Galeri?</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus "{deleteItem?.title || 'item ini'}"? Tindakan ini tidak dapat dibatalkan.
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

function SortableGalleryCard({
  item,
  isDragDisabled,
  onEdit,
  onDelete,
}: {
  item: any;
  isDragDisabled: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: item.id,
    disabled: isDragDisabled,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <GalleryCard
      ref={setNodeRef}
      style={style}
      item={item}
      dragHandleProps={!isDragDisabled ? { ...attributes, ...listeners } : undefined}
      isDragDisabled={isDragDisabled}
      onEdit={onEdit}
      onDelete={onDelete}
    />
  );
}

const GalleryCard = ({
  item,
  dragHandleProps,
  isDragDisabled,
  style,
  ref,
  onEdit,
  onDelete,
}: {
  item: any;
  dragHandleProps?: React.HTMLAttributes<HTMLButtonElement>;
  isDragDisabled: boolean;
  style?: React.CSSProperties;
  ref?: (node: HTMLElement | null) => void;
  onEdit: () => void;
  onDelete: () => void;
}) => {
  const [showActions, setShowActions] = useState(false);

  return (
    <div
      ref={ref}
      style={style}
      className="group bg-card rounded-xl border border-border shadow-sm hover:shadow-md transition-shadow overflow-hidden relative"
    >
      {/* Drag Handle - Only show when reordering is enabled */}
      {!isDragDisabled && (
        <button
          {...dragHandleProps}
          className="absolute top-2 left-2 z-20 p-1.5 rounded-lg bg-background/90 hover:bg-background cursor-grab active:cursor-grabbing transition-colors"
          aria-label="Drag to reorder"
        >
          <GripVertical className="w-4 h-4 text-muted-foreground" />
        </button>
      )}

      {/* Image */}
      <div className="relative h-48 bg-muted">
        {item.url ? (
          <img
            src={item.url}
            alt={item.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ImageIcon className="w-12 h-12 text-muted-foreground/30" />
          </div>
        )}

        {/* Actions Button */}
        <div className="absolute top-2 right-2">
          <button
            onClick={() => setShowActions(!showActions)}
            className="p-2 rounded-lg bg-background/90 hover:bg-background transition-colors shadow-sm"
          >
            <MoreVertical className="w-4 h-4 text-foreground" />
          </button>

          {showActions && (
            <div className="absolute right-0 top-full mt-1 w-40 bg-card rounded-lg border border-border shadow-lg z-10">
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

        {/* Category Badge */}
        {item.category && (
          <div className="absolute bottom-2 left-2">
            <span className="px-2 py-1 text-xs font-medium rounded-full bg-background/90 backdrop-blur-sm text-foreground">
              {item.category.name}
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="text-base font-semibold text-foreground mb-1 line-clamp-1">
          {item.title}
        </h3>
        <p className="text-sm text-muted-foreground line-clamp-2">
          {item.description}
        </p>
      </div>
    </div>
  );
};

// Gallery Item Form Dialog Component
function GalleryItemFormDialog({
  open,
  onOpenChange,
  mode,
  item,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  item?: any;
}) {
  const [imagePreview, setImagePreview] = useState<string>("");
  const [imagePath, setImagePath] = useState<string>("");
  const [previousImagePath, setPreviousImagePath] = useState<string>("");
  const [isNewImage, setIsNewImage] = useState(false);
  const [uploadError, setUploadError] = useState<string>("");

  const { data: categories } = useGalleryCategories();
  const createMutation = useCreateGalleryItem();
  const updateMutation = useUpdateGalleryItem();
  const uploadMutation = useUploadImage();
  const deleteMutation = useDeleteImage();

  const form = useForm<GalleryItemFormValues>({
    resolver: zodResolver(galleryItemFormSchema),
    defaultValues: {
      url: null,
      title: "",
      description: null,
      categoryId: null,
      order: 0,
    },
  });

  // Reset form when mode/item changes
  useEffect(() => {
    if (mode === "edit" && item) {
      form.reset({
        url: item.url || null,
        title: item.title,
        description: item.description || null,
        categoryId: item.categoryId || null,
        order: item.order || 0,
      });
      if (item.url) {
        setImagePreview(item.url);
        setPreviousImagePath(item.url);
        setIsNewImage(false);
      }
    } else {
      form.reset({
        url: null,
        title: "",
        description: null,
        categoryId: null,
        order: 0,
      });
      setImagePreview("");
      setImagePath("");
      setPreviousImagePath("");
      setIsNewImage(false);
    }
    setUploadError("");
  }, [mode, item, form]);

  const handleSubmit = async (values: GalleryItemFormValues) => {
    // Delete old image from Supabase if we replaced it with a new one
    if (mode === "edit" && isNewImage && previousImagePath && previousImagePath !== values.url) {
      try {
        const oldPath = previousImagePath.includes('/storage/v1/object/public/images/')
          ? previousImagePath.split('/storage/v1/object/public/images/')[1]
          : previousImagePath;
        await deleteMutation.mutateAsync({ path: oldPath });
      } catch (error) {
        console.error("Failed to delete old image from storage:", error);
      }
    }

    if (mode === "create") {
      await createMutation.mutateAsync({
        ...values,
        url: values.url || undefined,
        categoryId: values.categoryId || undefined,
      });
    } else {
      await updateMutation.mutateAsync({
        id: item.id,
        data: {
          ...values,
          url: values.url || undefined,
          categoryId: values.categoryId || undefined,
        },
      });
    }
    onOpenChange(false);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadError("");

      // Client-side validation: check file size before upload
      const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
      if (file.size > MAX_FILE_SIZE) {
        setUploadError("Ukuran gambar terlalu besar. Maksimal 5MB.");
        return;
      }

      // Client-side validation: check file type
      if (!file.type.startsWith("image/")) {
        setUploadError("Hanya file gambar yang diperbolehkan (PNG, JPG).");
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);

      try {
        const result = await uploadMutation.mutateAsync({
          file,
          path: "gallery",
        });
        form.setValue("url", result.url);
        setImagePath(result.path);
        setIsNewImage(true);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Failed to upload image";
        // Handle specific error messages
        if (errorMessage.toLowerCase().includes("5mb") || errorMessage.toLowerCase().includes("file size")) {
          setUploadError("Ukuran gambar terlalu besar. Maksimal 5MB.");
        } else if (errorMessage.toLowerCase().includes("payload too large") || errorMessage.includes("413")) {
          setUploadError("Ukuran gambar terlalu besar. Maksimal 5MB.");
        } else {
          setUploadError(errorMessage);
        }
        setImagePreview(item?.url || "");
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
    form.setValue("url", null);
    setUploadError("");
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Tambah Item Galeri" : "Edit Item Galeri"}
          </DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? "Tambahkan foto baru ke galeri"
              : "Edit detail item galeri"}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            {/* Title */}
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Judul</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      value={field.value || ""}
                      onChange={(e) => field.onChange(e.target.value || null)}
                      placeholder="Judul gambar"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Description */}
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
                      placeholder="Deskripsi singkat"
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
                  <FormLabel>Kategori (Opsional)</FormLabel>
                  <Select
                    value={field.value || ""}
                    onValueChange={field.onChange}
                  >
                    <FormControl>
                      <SelectTrigger>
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

            {/* Image Upload */}
            <FormField
              control={form.control}
              name="url"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Gambar</FormLabel>
                  <FormControl>
                    {!imagePreview ? (
                      <label className={`flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${uploadError ? "border-red-300 hover:bg-red-50/50 dark:border-red-900 dark:hover:bg-red-950/50" : "border-border hover:bg-muted/50"}`}>
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                          {uploadMutation.isPending ? (
                            <Loader2 className="w-8 h-8 text-muted-foreground mb-2 animate-spin" />
                          ) : (
                            <Upload className="w-8 h-8 text-muted-foreground mb-2" />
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
                          className="w-full h-40 object-cover"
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
                  {uploadError && (
                    <p className="text-xs text-destructive flex items-center gap-1 mt-1">
                      <AlertCircle className="w-3 h-3" />
                      {uploadError}
                    </p>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />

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
                {mode === "create" ? "Tambah" : "Simpan"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
