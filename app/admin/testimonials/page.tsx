"use client";

import { useState } from "react";
import Link from "next/link";
import { useTestimonials, useDeleteTestimonial } from "@/hooks/use-testimonial";
import {
  Plus,
  Search,
  Star,
  User,
  MessageSquare,
  MoreVertical,
  Pencil,
  Trash2,
  ChevronDown,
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type RatingFilter = "all" | 1 | 2 | 3 | 4 | 5;

export default function TestimonialsListPage() {
  const [filters, setFilters] = useState<{
    rating?: number;
  }>({});

  const [ratingFilter, setRatingFilter] = useState<RatingFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Delete mutation
  const deleteMutation = useDeleteTestimonial();
  const [deleteTestimonial, setDeleteTestimonial] = useState<{ id: string; name: string } | null>(null);

  // Fetch testimonials with filters
  const { data: testimonials, isLoading } = useTestimonials(
    Object.keys(filters).length > 0 ? filters : undefined
  );

  // Update filters when rating changes
  const handleRatingChange = (rating: RatingFilter) => {
    setRatingFilter(rating);
    setFilters((prev) => ({
      ...prev,
      rating: rating === "all" ? undefined : rating,
    }));
  };

  const getRatingCount = (rating: RatingFilter) => {
    if (!testimonials) return 0;
    if (rating === "all") return testimonials.length;
    return testimonials.filter((t) => t.rating === rating).length;
  };

  const handleDelete = () => {
    if (deleteTestimonial) {
      deleteMutation.mutate(deleteTestimonial.id);
      setDeleteTestimonial(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* Page Actions */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground mb-1">Testimoni</h1>
          <p className="text-sm text-muted-foreground">
            {testimonials?.length || 0} {testimonials?.length === 1 ? "testimoni" : "testimoni"} total
          </p>
        </div>
        <Link href="/admin/testimonials/new">
          <Button className="gap-2">
            <Plus className="w-4 h-4" />
            Testimoni Baru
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
            placeholder="Cari testimoni..."
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-border bg-card focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        {/* Rating Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="gap-2 min-w-[140px] justify-between">
              <span>
                {ratingFilter === "all"
                  ? "Semua Rating"
                  : `${ratingFilter} Bintang`}
              </span>
              <ChevronDown className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuItem
              onClick={() => handleRatingChange("all")}
              className="justify-between cursor-pointer"
            >
              <span>Semua Rating</span>
              <span className="text-xs text-muted-foreground">{getRatingCount("all")}</span>
            </DropdownMenuItem>
            {[5, 4, 3, 2, 1].map((rating) => (
              <DropdownMenuItem
                key={rating}
                onClick={() => handleRatingChange(rating as RatingFilter)}
                className="justify-between cursor-pointer"
              >
                <span className="flex items-center gap-1">
                  {rating} <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                </span>
                <span className="text-xs text-muted-foreground">{getRatingCount(rating as RatingFilter)}</span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-card rounded-xl border border-border overflow-hidden">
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
          {!testimonials || testimonials.length === 0 ? (
            <div className="col-span-full text-center py-16">
              <MessageSquare className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Tidak ada testimoni ditemukan
              </h3>
              <p className="text-sm text-muted-foreground mb-6">
                Mulai dengan membuat testimoni pertama Anda
              </p>
              <Link href="/admin/testimonials/new">
                <Button className="gap-2">
                  <Plus className="w-4 h-4" />
                  Buat Testimoni
                </Button>
              </Link>
            </div>
          ) : (
            testimonials
              .filter((t) =>
                searchQuery === "" ||
                t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                t.comment.toLowerCase().includes(searchQuery.toLowerCase())
              )
              .map((testimonial) => (
                <TestimonialCard
                  key={testimonial.id}
                  testimonial={testimonial}
                  onDelete={() => setDeleteTestimonial({ id: testimonial.id, name: testimonial.name })}
                />
              ))
          )}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteTestimonial} onOpenChange={(open) => !open && setDeleteTestimonial(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Testimoni?</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus testimoni dari "{deleteTestimonial?.name}"? Tindakan ini tidak dapat dibatalkan.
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

function TestimonialCard({ testimonial, onDelete }: { testimonial: any; onDelete: () => void }) {
  const [showActions, setShowActions] = useState(false);

  return (
    <div className="group bg-card rounded-xl border border-border shadow-sm hover:shadow-md transition-shadow overflow-hidden">
      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-3 flex-1">
            {/* Avatar */}
            {testimonial.avatar ? (
              <img
                src={testimonial.avatar}
                alt={testimonial.name}
                className="w-12 h-12 rounded-full object-cover"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                <User className="w-6 h-6 text-muted-foreground" />
              </div>
            )}

            <div className="flex-1 min-w-0">
              <h3 className="text-base font-semibold text-foreground line-clamp-1">
                {testimonial.name}
              </h3>
              {testimonial.position && (
                <p className="text-xs text-muted-foreground truncate">
                  {testimonial.position}
                </p>
              )}
            </div>
          </div>

          {/* Actions */}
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
                    href={`/admin/testimonials/${testimonial.id}/edit`}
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

        {/* Rating */}
        <div className="mb-3">
          <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`w-4 h-4 ${
                  star <= testimonial.rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/30"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Comment */}
        <p className="text-sm text-muted-foreground line-clamp-3 mb-3">
          {testimonial.comment}
        </p>

        {/* Date */}
        <div className="pt-3 border-t border-border">
          <span className="text-xs text-muted-foreground">
            {new Date(testimonial.createdAt).toLocaleDateString('id-ID', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </span>
        </div>
      </div>
    </div>
  );
}
