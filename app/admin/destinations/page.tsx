"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useDestinations, useDeleteDestination } from "@/hooks/use-destination";
import { useDestinationCategories } from "@/hooks/use-category";
import type { DestinationsFilters } from "@/services/destination.service";
import {
  Plus,
  Search,
  MapPin,
  Calendar,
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

export default function DestinationsListPage() {
  const [filters, setFilters] = useState<DestinationsFilters>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  // Delete mutation
  const deleteMutation = useDeleteDestination();
  const [deleteDestination, setDeleteDestination] = useState<{ slug: string; title: string } | null>(null);

  // Fetch destinations with filters
  const { data: destinations, isLoading } = useDestinations(
    Object.keys(filters).length > 0 ? filters : undefined
  );

  // Fetch categories
  const { data: categories } = useDestinationCategories();

  // Update filters
  useEffect(() => {
    const newFilters: DestinationsFilters = {};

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

  const handleDelete = () => {
    if (deleteDestination) {
      deleteMutation.mutate(deleteDestination.slug);
      setDeleteDestination(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground mb-1">Destinasi</h1>
          <p className="text-sm text-muted-foreground">
            {destinations?.length || 0}{" "}
            {destinations?.length === 1 ? "destinasi" : "destinasi"} total
          </p>
        </div>
        <Link href="/admin/destinations/new">
          <Button className="gap-2">
            <Plus className="w-4 h-4" />
            Destinasi Baru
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
            placeholder="Cari destinasi..."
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
            <div
              key={i}
              className="bg-card rounded-xl border border-border overflow-hidden"
            >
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
          {!destinations || destinations.length === 0 ? (
            <div className="col-span-full text-center py-16">
              <MapPin className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Tidak ada destinasi ditemukan
              </h3>
              <p className="text-sm text-muted-foreground mb-6">
                {searchQuery || selectedCategory !== "all" || statusFilter !== "all"
                  ? "Coba sesuaikan filter Anda"
                  : "Mulai dengan membuat destinasi pertama Anda"}
              </p>
              {!searchQuery &&
                selectedCategory === "all" &&
                statusFilter === "all" && (
                  <Link href="/admin/destinations/new">
                    <Button className="gap-2">
                      <Plus className="w-4 h-4" />
                      Buat Destinasi
                    </Button>
                  </Link>
                )}
            </div>
          ) : (
            destinations.map((destination) => (
              <DestinationCard
                key={destination.id}
                destination={destination}
                onDelete={() => setDeleteDestination({ slug: destination.slug, title: destination.title })}
              />
            ))
          )}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteDestination} onOpenChange={(open) => !open && setDeleteDestination(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Destinasi?</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus "{deleteDestination?.title}"? Tindakan ini tidak dapat dibatalkan.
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

function DestinationCard({ destination, onDelete }: { destination: any; onDelete: () => void }) {
  const [showActions, setShowActions] = useState(false);

  return (
    <div className="group bg-card rounded-xl border border-border shadow-sm hover:shadow-md transition-shadow overflow-hidden">
      {/* Image */}
      <div className="relative h-40 bg-muted">
        {destination.imageUrl ? (
          <img
            src={destination.imageUrl}
            alt={destination.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <MapPin className="w-12 h-12 text-muted-foreground/30" />
          </div>
        )}

        {/* Status Badge */}
        <div className="absolute top-2 right-2">
          <span
            className={`
            px-2 py-1 text-xs font-medium rounded-full
            ${
              destination.published
                ? "bg-green-500/90 text-white"
                : "bg-muted/90 text-muted-foreground"
            }
          `}
          >
            {destination.published ? "Published" : "Draft"}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="text-base font-semibold text-foreground line-clamp-1 flex-1">
            {destination.title}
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
                    href={`/admin/destinations/${destination.slug}/edit`}
                    onClick={() => setShowActions(false)}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-foreground hover:bg-muted rounded-md transition-colors"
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
          {destination.description}
        </p>

        {/* Meta */}
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            <span className="truncate">{destination.location}</span>
          </div>
          {destination.published && destination.publishedAt && (
            <div className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              <span>
                {new Date(destination.publishedAt).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            </div>
          )}
        </div>

        {/* Category */}
        {destination.category && (
          <div className="mt-3 pt-3 border-t border-border">
            <span className="text-xs text-muted-foreground">
              Kategori:{" "}
              <span className="font-medium text-foreground">
                {destination.category.name}
              </span>
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
