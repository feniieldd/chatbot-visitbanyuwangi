"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePackages, useDeletePackage } from "@/hooks/use-package";
import { usePackageCategories } from "@/hooks/use-category";
import type { PackagesFilters } from "@/services/package.service";
import {
  Plus,
  Search,
  Calendar,
  Clock,
  Package as PackageIcon,
  MoreVertical,
  Pencil,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type StatusFilter = "all" | "published" | "draft";

export default function PackagesListPage() {
  const [filters, setFilters] = useState<PackagesFilters>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  // Delete mutation
  const deleteMutation = useDeletePackage();
  const [deletePackage, setDeletePackage] = useState<{ slug: string; title: string } | null>(null);

  // Fetch packages with filters
  const { data: packages, isLoading } = usePackages(
    Object.keys(filters).length > 0 ? filters : undefined
  );

  // Fetch categories
  const { data: categories } = usePackageCategories();

  // Update filters
  useEffect(() => {
    const newFilters: PackagesFilters = {};

    if (searchQuery.trim()) {
      newFilters.search = searchQuery.trim();
    }

    if (selectedCategory !== "all") {
      newFilters.categoryId = selectedCategory;
    }

    if (statusFilter === "published") {
      newFilters.published = true;
    } else if (statusFilter === "draft") {
      newFilters.published = false;
    }

    setFilters(newFilters);
  }, [searchQuery, selectedCategory, statusFilter]);

  const formatPrice = (price: number): string => {
    return new Intl.NumberFormat("id-ID").format(price);
  };

  const handleDelete = () => {
    if (deletePackage) {
      deleteMutation.mutate(deletePackage.slug);
      setDeletePackage(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground mb-1">Paket Wisata</h1>
          <p className="text-sm text-muted-foreground">
            {packages?.length || 0} {packages?.length === 1 ? "paket" : "paket"} total
          </p>
        </div>
        <Link href="/admin/packages/new">
          <Button className="gap-2">
            <Plus className="w-4 h-4" />
            Paket Baru
          </Button>
        </Link>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        {/* Search Bar */}
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari paket wisata..."
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-border bg-card focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        {/* Status Dropdown */}
        <Select
          value={statusFilter}
          onValueChange={(v) => setStatusFilter(v as StatusFilter)}
        >
          <SelectTrigger className="min-w-[140px]">
            <SelectValue placeholder="Semua Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Status</SelectItem>
            <SelectItem value="published">Published</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
          </SelectContent>
        </Select>

        {/* Category Dropdown */}
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="min-w-[160px]">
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-card rounded-xl border border-border overflow-hidden">
              <Skeleton className="w-full h-40" />
              <div className="p-4 space-y-2">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {!packages || packages.length === 0 ? (
            <div className="col-span-full text-center py-16">
              <PackageIcon className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Tidak ada paket ditemukan
              </h3>
              <p className="text-sm text-muted-foreground mb-6">
                {searchQuery || selectedCategory !== "all" || statusFilter !== "all"
                  ? "Coba sesuaikan filter Anda"
                  : "Mulai dengan membuat paket pertama Anda"}
              </p>
              {!searchQuery &&
                selectedCategory === "all" &&
                statusFilter === "all" && (
                  <Link href="/admin/packages/new">
                    <Button className="gap-2">
                      <Plus className="w-4 h-4" />
                      Buat Paket
                    </Button>
                  </Link>
                )}
            </div>
          ) : (
            packages.map((pkg) => (
              <PackageCard
                key={pkg.id}
                package={pkg}
                formatPrice={formatPrice}
                onDelete={() => setDeletePackage({ slug: pkg.slug, title: pkg.title })}
              />
            ))
          )}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deletePackage} onOpenChange={(open) => !open && setDeletePackage(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Paket Wisata?</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus "{deletePackage?.title}"? Tindakan ini tidak dapat dibatalkan.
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

function PackageCard({
  package: pkg,
  formatPrice,
  onDelete,
}: {
  package: any;
  formatPrice: (price: number) => string;
  onDelete: () => void;
}) {
  const [showActions, setShowActions] = useState(false);

  return (
    <div className="group bg-card rounded-xl border border-border shadow-sm hover:shadow-md transition-shadow overflow-hidden">
      {/* Image */}
      <div className="relative h-40 bg-muted">
        {pkg.imageUrl ? (
          <img
            src={pkg.imageUrl}
            alt={pkg.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <PackageIcon className="w-12 h-12 text-muted-foreground/30" />
          </div>
        )}

        {/* Status Badge */}
        <div className="absolute top-2 right-2">
          <span
            className={`
            px-2 py-1 text-xs font-medium rounded-full
            ${
              pkg.published
                ? "bg-green-500/90 text-white"
                : "bg-muted/90 text-muted-foreground"
            }
          `}
          >
            {pkg.published ? "Published" : "Draft"}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="text-base font-semibold text-foreground line-clamp-1 flex-1">
            {pkg.title}
          </h3>
          <div className="relative">
            <button
              onClick={() => setShowActions(!showActions)}
              className="p-1 rounded hover:bg-muted transition-colors"
            >
              <MoreVertical className="w-4 h-4 text-muted-foreground" />
            </button>

            {showActions && (
              <div className="absolute right-0 top-full mt-1 w-40 bg-card rounded-lg border border-border shadow-lg z-10">
                <div className="p-1">
                  <Link
                    href={`/admin/packages/${pkg.slug}/edit`}
                    onClick={() => setShowActions(false)}
                    className="flex items-center gap-2 px-3 py-2 text-sm text-foreground hover:bg-muted rounded-md transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                    Edit
                  </Link>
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

        <p className="text-sm text-muted-foreground truncate line-clamp-2 mb-3">
          {pkg.description}
        </p>

        {/* Price & Duration */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1 text-sm font-semibold text-primary">
            <span className="text-xs">Rp</span>
            <span>{formatPrice(pkg.price)}</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="w-3 h-3" />
            <span>{pkg.duration}</span>
          </div>
        </div>

        {/* Category */}
        {pkg.category && (
          <div className="pt-3 border-t border-border">
            <span className="text-xs text-muted-foreground">
              Kategori:{" "}
              <span className="font-medium text-foreground">
                {pkg.category.name}
              </span>
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
