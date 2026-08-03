"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useArticles, useDeleteArticle } from "@/hooks/use-article";
import { useArticleCategories } from "@/hooks/use-category";
import {
  Plus,
  Search,
  Calendar,
  Clock,
  User,
  FileText,
  MoreVertical,
  Pencil,
  Trash2,
  Check,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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

type StatusFilter = "all" | "published" | "draft";

export default function ArticlesListPage() {
  const [filters, setFilters] = useState<{
    search?: string;
    categoryId?: string;
    published?: boolean;
  }>({});

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Delete mutation
  const deleteMutation = useDeleteArticle();
  const [deleteArticle, setDeleteArticle] = useState<{ slug: string; title: string } | null>(null);

  // Fetch articles with filters
  const { data: articles, isLoading } = useArticles(
    Object.keys(filters).length > 0 ? filters : undefined
  );

  // Fetch categories for dropdown
  const { data: categories } = useArticleCategories();

  // Update filters when search, status, or category changes
  useEffect(() => {
    const newFilters: typeof filters = {};

    if (searchQuery.trim()) {
      newFilters.search = searchQuery.trim();
    }

    if (statusFilter === "published") {
      newFilters.published = true;
    } else if (statusFilter === "draft") {
      newFilters.published = false;
    }

    if (filters.categoryId) {
      newFilters.categoryId = filters.categoryId;
    }

    setFilters(newFilters);
  }, [searchQuery, statusFilter, filters.categoryId]);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
  };

  const handleStatusChange = (status: StatusFilter) => {
    setStatusFilter(status);
  };

  const handleCategoryChange = (categoryId: string | undefined) => {
    setFilters((prev) => ({ ...prev, categoryId }));
  };

  const getStatusCount = (status: "all" | "published" | "draft") => {
    if (!articles) return 0;
    switch (status) {
      case "all":
        return articles.length;
      case "published":
        return articles.filter((a) => a.published).length;
      case "draft":
        return articles.filter((a) => !a.published).length;
    }
  };

  const handleDelete = () => {
    if (deleteArticle) {
      deleteMutation.mutate(deleteArticle.slug);
      setDeleteArticle(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* Page Actions */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground mb-1">Artikel</h1>
          <p className="text-sm text-muted-foreground">
            {articles?.length || 0} {articles?.length === 1 ? "artikel" : "artikel"} total
          </p>
        </div>
        <Link href="/admin/articles/new">
          <Button className="gap-2">
            <Plus className="w-4 h-4" />
            Artikel Baru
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
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Cari artikel..."
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-border bg-card focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        {/* Status Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="gap-2 min-w-[140px] justify-between">
              <span>
                {statusFilter === "published"
                  ? "Published"
                  : statusFilter === "draft"
                  ? "Drafts"
                  : "Semua Status"}
              </span>
              <ChevronDown className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuItem
              onClick={() => handleStatusChange("all")}
              className="justify-between cursor-pointer"
            >
              <span>Semua Status</span>
              <span className="text-xs text-muted-foreground">{getStatusCount("all")}</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => handleStatusChange("published")}
              className="justify-between cursor-pointer"
            >
              <span>Published</span>
              <span className="text-xs text-muted-foreground">{getStatusCount("published")}</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => handleStatusChange("draft")}
              className="justify-between cursor-pointer"
            >
              <span>Drafts</span>
              <span className="text-xs text-muted-foreground">{getStatusCount("draft")}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Category Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              className="gap-2 min-w-[140px] justify-between"
            >
              <span>
                {filters.categoryId
                  ? categories?.find((c) => c.id === filters.categoryId)?.name
                  : "Semua Kategori"}
              </span>
              <ChevronDown className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuItem
              onClick={() => handleCategoryChange(undefined)}
              className="justify-between cursor-pointer"
            >
              <span>Semua Kategori</span>
              {!filters.categoryId && <Check className="w-4 h-4" />}
            </DropdownMenuItem>
            {categories?.map((cat) => (
              <DropdownMenuItem
                key={cat.id}
                onClick={() => handleCategoryChange(cat.id)}
                className="justify-between cursor-pointer"
              >
                <span>{cat.name}</span>
                {filters.categoryId === cat.id && <Check className="w-4 h-4" />}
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
          {!articles || articles.length === 0 ? (
            <div className="col-span-full text-center py-16">
              <FileText className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Tidak ada artikel ditemukan
              </h3>
              <p className="text-sm text-muted-foreground mb-6">
                {searchQuery || filters.categoryId || statusFilter !== "all"
                  ? "Coba sesuaikan pencarian atau filter Anda"
                  : "Mulai dengan membuat artikel pertama Anda"}
              </p>
              {!searchQuery && !filters.categoryId && statusFilter === "all" && (
                <Link href="/admin/articles/new">
                  <Button className="gap-2">
                    <Plus className="w-4 h-4" />
                    Buat Artikel
                  </Button>
                </Link>
              )}
            </div>
          ) : (
            articles.map((article) => (
              <ArticleCard
                key={article.id}
                article={article}
                onDelete={() => setDeleteArticle({ slug: article.slug, title: article.title })}
              />
            ))
          )}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteArticle} onOpenChange={(open) => !open && setDeleteArticle(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Artikel?</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus "{deleteArticle?.title}"? Tindakan ini tidak dapat dibatalkan.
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

function ArticleCard({ article, onDelete }: { article: any; onDelete: () => void }) {
  const [showActions, setShowActions] = useState(false);

  return (
    <div className="group bg-card rounded-xl border border-border shadow-sm hover:shadow-md transition-shadow overflow-hidden">
      {/* Image */}
      <div className="relative h-40 bg-muted">
        {article.coverImage ? (
          <img
            src={article.coverImage}
            alt={article.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <FileText className="w-12 h-12 text-muted-foreground/30" />
          </div>
        )}

        {/* Status Badge */}
        <div className="absolute top-2 right-2">
          <span className={`
            px-2 py-1 text-xs font-medium rounded-full
            ${article.published
              ? "bg-green-500/90 text-white"
              : "bg-muted/90 text-muted-foreground"
            }
          `}>
            {article.published ? "Published" : "Draft"}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="text-base font-semibold text-foreground line-clamp-1 flex-1">
            {article.title}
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
                    href={`/admin/articles/${article.slug}/edit`}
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
          {article.description}
        </p>

        {/* Meta */}
        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground mb-3">
          <span className="flex items-center gap-1">
            <User className="w-3 h-3" />
            {article.author}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {article.readTime}
          </span>
        </div>

        {/* Category */}
        {article.category && (
          <div className="pt-3 border-t border-border">
            <span className="text-xs text-muted-foreground">
              Kategori: <span className="font-medium text-foreground">{article.category.name}</span>
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
