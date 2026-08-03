// Admin UI types - aligned with API structure

export interface Article {
  id: string;
  title: string;
  description: string;
  categoryId?: string | null;
  category?: ArticleCategory | null;
  readTime: string;
  author: string;
  coverImage?: string | null;
  content: string;
  published: boolean;
  publishedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
  slug?: string;
}

export interface ArticleCategory {
  id: string;
  name: string;
}

export interface DestinationCategory {
  id: string;
  name: string;
  description?: string;
  imageUrl?: string;
}

export interface Destination {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  category?: DestinationCategory | null;
  location: string;
  imageUrl: string;
  content: string;
  published: boolean;
  publishedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
  slug?: string;
}

export interface PackageCategory {
  id: string;
  name: string;
  description?: string;
  imageUrl?: string;
}

export interface Package {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  category?: PackageCategory | null;
  duration: string;
  price: number;
  priceDisplay?: string | null;
  imageUrl: string;
  content: string;
  published: boolean;
  publishedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
  slug?: string;
}

export interface GalleryCategory {
  id: string;
  name: string;
}

export interface GalleryItem {
  id: string;
  url: string;
  title: string;
  description: string;
  categoryId: string;
  category?: GalleryCategory | null;
  order: number;
  createdAt: Date;
}

export interface Recommendation {
  id: string;
  sourceType: string;
  sourceId: string;
  targetType: string;
  targetId: string;
  position?: number | null;
  source?: Record<string, unknown>;
}

// Form state for article editor
export interface ArticleFormData {
  title: string;
  description: string;
  categoryId?: string;
  readTime: string;
  author: string;
  coverImage?: string;
  content: string;
  published: boolean;
  publishedAt?: string;
  recommendations?: RecommendationInput[];
}

export interface RecommendationInput {
  sourceType: string;
  sourceId: string;
  position?: number;
}

// Form state for article editor
export interface ArticleFormData {
  title: string;
  description: string;
  categoryId?: string;
  readTime: string;
  author: string;
  coverImage?: string;
  content: string;
  published: boolean;
  publishedAt?: string;
  recommendations?: RecommendationInput[];
}

export interface RecommendationInput {
  sourceType: string;
  sourceId: string;
  position?: number;
}

// Form state for destination editor
export interface DestinationFormData {
  title: string;
  description: string;
  categoryId?: string;
  location: string;
  imageUrl?: string;
  content: string;
  published: boolean;
  publishedAt?: string;
}

// Form state for package editor
export interface PackageFormData {
  title: string;
  description: string;
  categoryId?: string;
  duration: string;
  price: number;
  priceDisplay?: string;
  imageUrl?: string;
  content: string;
  published: boolean;
  publishedAt?: string;
}

// UI state
export type ArticleStatus = "draft" | "published";
export type SaveStatus = "idle" | "saving" | "success" | "error";

export interface ArticleListFilters {
  search?: string;
  category?: string;
  status?: "all" | ArticleStatus;
}

// MultiSelect Dropdown types
export interface MultiSelectOption {
  id: string;
  name: string;
  type: string;
}

export interface MultiSelectGroup {
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  options: MultiSelectOption[];
}

// Activity Log
export interface ActivityLog {
  id: string;
  action: "created" | "updated" | "published" | "unpublished" | "deleted";
  entityType: "article" | "destination" | "package" | "gallery" | "category";
  entityId: string;
  entityName: string;
  changes?: Record<string, unknown> | null;
  userId?: string | null;
  user?: {
    name: string;
  } | null;
  createdAt: Date;
}

export interface ActivityLogFilters {
  entityType?: string;
  action?: string;
  limit?: number;
}
