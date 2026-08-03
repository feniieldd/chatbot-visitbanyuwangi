import { db } from "@/lib/db";
import type { ApiResponse } from "@/types/api-response";
import { ErrorCode } from "@/enums/error-code";
import type { ActivityLog } from "@prisma/client";

export async function GET() {
  try {
    // Get counts for each entity
    const [
      articlesCount,
      publishedArticlesCount,
      destinationsCount,
      publishedDestinationsCount,
      packagesCount,
      publishedPackagesCount,
      galleryItemsCount,
      categoriesCount,
      recentActivityLogs,
    ] = await Promise.all([
      // Articles
      db.article.count(),
      db.article.count({ where: { published: true } }),

      // Destinations
      db.destination.count(),
      db.destination.count({ where: { published: true } }),

      // Packages
      db.package.count(),
      db.package.count({ where: { published: true } }),

      // Gallery
      db.galleryItem.count(),

      // Categories (all types)
      Promise.all([
        db.articleCategory.count(),
        db.destinationCategory.count(),
        db.packageCategory.count(),
        db.galleryCategory.count(),
      ]).then((counts) => counts.reduce((a: number, b: number) => a + b, 0)),

      // Recent activity logs (last 5)
      db.activityLog.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
      }),
    ]);

    const response: ApiResponse<DashboardStats> = {
      success: true,
      data: {
        articles: {
          total: articlesCount,
          published: publishedArticlesCount,
          draft: articlesCount - publishedArticlesCount,
        },
        destinations: {
          total: destinationsCount,
          published: publishedDestinationsCount,
          draft: destinationsCount - publishedDestinationsCount,
        },
        packages: {
          total: packagesCount,
          published: publishedPackagesCount,
          draft: packagesCount - publishedPackagesCount,
        },
        gallery: {
          total: galleryItemsCount,
        },
        categories: {
          total: categoriesCount,
        },
        recentActivity: recentActivityLogs.map((log: ActivityLog) => ({
          id: log.id,
          action: log.action,
          entityType: log.entityType,
          entityName: log.entityName,
          user: null, // TODO: Implement user lookup from Supabase
          createdAt: log.createdAt,
        })),
      },
    };

    return Response.json(response);
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    const response: ApiResponse<never> = {
      success: false,
      error: {
        code: ErrorCode.INTERNAL_ERROR,
        message: "Something went wrong",
      },
    };
    return Response.json(response, { status: 500 });
  }
}

// Types
export interface EntityStats {
  total: number;
  published?: number;
  draft?: number;
}

export interface DashboardStats {
  articles: EntityStats;
  destinations: EntityStats;
  packages: EntityStats;
  gallery: {
    total: number;
  };
  categories: {
    total: number;
  };
  recentActivity: {
    id: string;
    action: string;
    entityType: string;
    entityName: string;
    user: string | null;
    createdAt: Date;
  }[];
}
