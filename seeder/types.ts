/**
 * Helper types for database seeding
 * These are simplified versions of the admin types without id fields
 */

// Base URL for Supabase Storage
export const SUPABASE_STORAGE_BASE_URL = 'https://nllzzyvbxcznyckwqqlv.supabase.co/storage/v1/object/public/images/';

// Helper to generate Supabase Storage URL
export function storageUrl(path: string): string {
  return `${SUPABASE_STORAGE_BASE_URL}${path}`;
}

// Destination Category (no id - let Prisma generate)
export interface SeedDestinationCategory {
  name: string;
  description: string;
  imageUrl: string;
}

// Destination (no id - let Prisma generate)
export interface SeedDestination {
  title: string;
  description: string;
  categoryId: string; // This will be resolved after seeding categories
  location: string;
  imageUrl: string;
  content: string;
  published: boolean;
}

// Package Category (no id - let Prisma generate)
export interface SeedPackageCategory {
  name: string;
  description: string;
  imageUrl: string;
}

// Package (no id - let Prisma generate)
export interface SeedPackage {
  title: string;
  description: string;
  categoryId: string; // This will be resolved after seeding categories
  duration: string;
  price: number;
  priceDisplay: string;
  imageUrl: string;
  content: string;
  published: boolean;
}

// Article Category (no id - let Prisma generate)
export interface SeedArticleCategory {
  name: string;
}

// Article (no id - let Prisma generate)
export interface SeedArticle {
  title: string;
  description: string;
  categoryId: string; // This will be resolved after seeding categories
  readTime: string;
  author: string;
  coverImage: string;
  content: string;
  published: boolean;
  publishedAt?: Date;
}

// Gallery Category (no id - let Prisma generate)
export interface SeedGalleryCategory {
  name: string;
}

// Gallery Item (no id - let Prisma generate)
export interface SeedGalleryItem {
  url: string;
  title: string;
  description: string;
  categoryId: string; // This will be resolved after seeding categories
  order: number;
}
