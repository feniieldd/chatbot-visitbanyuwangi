/**
 * Article Service
 * API functions for articles
 */

import { ApiResponse } from '@/types/api-response';
import { api } from '@/lib/api';

// Types
export interface ArticleCategory {
  id: string;
  slug: string;
  name: string;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  description: string;
  categoryId: string | null;
  category?: ArticleCategory | null;
  readTime: string;
  author: string;
  coverImage: string | null;
  content: string;
  published: boolean;
  publishedAt: Date | null;
  createdAt: string;
  updatedAt: string;
  recommendations?: Recommendation[];
}

export interface Recommendation {
  id: string;
  sourceType: string;
  sourceId: string;
  targetType: string;
  targetId: string;
  position: number;
  createdAt: string;
}

export interface RecommendationInput {
  targetType: string;
  targetId: string;
  position?: number;
}

export interface CreateArticleData {
  title: string;
  description: string;
  categoryId?: string | null;
  readTime: string;
  author: string;
  coverImage?: string | null;
  content: string;
  published?: boolean;
  publishedAt?: Date | null;
  recommendations?: RecommendationInput[];
}

export interface UpdateArticleData {
  title?: string;
  description?: string;
  categoryId?: string | null;
  readTime?: string;
  author?: string;
  coverImage?: string | null;
  content?: string;
  published?: boolean;
  publishedAt?: Date | null;
  recommendations?: RecommendationInput[];
}

export interface ArticlesFilters {
  search?: string;
  categoryId?: string;
  published?: boolean;
}

// Service
export const articleService = {
  async getArticles(filters?: ArticlesFilters): Promise<Article[]> {
    const params = new URLSearchParams();
    if (filters?.categoryId) {
      params.set('category', filters.categoryId);
    }
    if (filters?.search) {
      params.set('search', filters.search);
    }
    if (filters?.published !== undefined) {
      params.set('published', String(filters.published));
    }
    const queryString = params.toString() ? `?${params.toString()}` : '';
    const response = await api.get<ApiResponse<Article[]>>(`/articles${queryString}`);
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to fetch articles');
  },

  async getArticle(slug: string): Promise<Article> {
    const response = await api.get<ApiResponse<Article>>(`/articles/${slug}`);
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to fetch article');
  },

  async createArticle(data: CreateArticleData): Promise<Article> {
    const response = await api.post<ApiResponse<Article>>('/articles', data);
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to create article');
  },

  async updateArticle(slug: string, data: UpdateArticleData): Promise<Article> {
    const response = await api.put<ApiResponse<Article>>(`/articles/${slug}`, data);
    if (response.success) {
      return response.data;
    }
    throw new Error(response.error?.message || 'Failed to update article');
  },

  async deleteArticle(slug: string): Promise<void> {
    const response = await api.delete<ApiResponse<{ id: string }>>(`/articles/${slug}`);
    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to delete article');
    }
  },
};
