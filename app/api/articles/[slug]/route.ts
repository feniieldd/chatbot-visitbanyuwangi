import { db } from "@/lib/db";
import { ErrorCode } from "@/enums/error-code";
import type { ApiResponse } from "@/types/api-response";
import { updateArticleSchema, type UpdateArticleInput } from "@/schema/article";
import { ZodError } from "zod";
import { deleteStorageImage } from "@/lib/storage";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

type RecommendationWithSource = {
  id: string;
  sourceType: string;
  sourceId: string;
  targetType: string;
  targetId: string;
  position: number | null;
  createdAt: Date;
  source?: Record<string, unknown>;
};

// GET - Get article by slug
export async function GET(request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;

    const article = await db.article.findUnique({
      where: { slug },
      include: {
        category: true,
      },
    });

    if (!article) {
      const response: ApiResponse<never> = {
        success: false,
        error: {
          code: ErrorCode.NOT_FOUND,
          message: "Article not found",
        },
      };
      return Response.json(response, { status: 404 });
    }

    // Fetch recommendations where this article is the source (what it recommends)
    const recommendations = await db.recommendation.findMany({
      where: {
        sourceType: "Article",
        sourceId: article.id,
      },
      orderBy: {
        position: "asc",
      },
    });

    // Fetch actual source entities based on sourceType
    const recommendationsWithSources: RecommendationWithSource[] = await Promise.all(
      recommendations.map(async (rec: { id: string; sourceType: string; sourceId: string; targetType: string; targetId: string; position: number | null; createdAt: Date }) => {
        let source: Record<string, unknown> | undefined;

        switch (rec.sourceType) {
          case "Package":
            source = await db.package.findUnique({
              where: { id: rec.sourceId },
              include: { category: true },
            }) || undefined;
            break;
          case "Destination":
            source = await db.destination.findUnique({
              where: { id: rec.sourceId },
              include: { category: true },
            }) || undefined;
            break;
          case "Article":
            source = await db.article.findUnique({
              where: { id: rec.sourceId },
              include: { category: true },
            }) || undefined;
            break;
          case "DestinationCategory":
            source = await db.destinationCategory.findUnique({
              where: { id: rec.sourceId },
            }) || undefined;
            break;
          case "PackageCategory":
            source = await db.packageCategory.findUnique({
              where: { id: rec.sourceId },
            }) || undefined;
            break;
          case "ArticleCategory":
            source = await db.articleCategory.findUnique({
              where: { id: rec.sourceId },
            }) || undefined;
            break;
          case "GalleryCategory":
            source = await db.galleryCategory.findUnique({
              where: { id: rec.sourceId },
            }) || undefined;
            break;
        }

        return {
          ...rec,
          source,
        };
      })
    );

    const response: ApiResponse<typeof article & { recommendations: typeof recommendationsWithSources }> = {
      success: true,
      data: {
        ...article,
        recommendations: recommendationsWithSources,
      } as unknown as typeof article & { recommendations: typeof recommendationsWithSources },
    };

    return Response.json(response);
  } catch (error) {
    console.error("Error fetching article:", error);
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

// PUT - Update article
export async function PUT(request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const body = await request.json();

    // Validate with Zod
    const validatedData: UpdateArticleInput = updateArticleSchema.parse(body);

    // Extract recommendations
    const { recommendations, ...articleData } = validatedData;

    const article = await db.article.update({
      where: { slug },
      data: articleData,
      include: {
        category: true,
      },
    });

    // Handle recommendations if provided
    if (recommendations !== undefined) {
      // Delete old recommendations where this article is the source (what it recommends)
      await db.recommendation.deleteMany({
        where: {
          sourceType: "Article",
          sourceId: article.id,
        },
      });

      // Create new recommendations
      if (recommendations.length > 0) {
        await db.recommendation.createMany({
          data: recommendations.map((rec) => ({
            sourceType: "Article",
            sourceId: article.id,
            targetType: rec.targetType,
            targetId: rec.targetId,
            position: rec.position,
          })),
        });
      }
    }

    const response: ApiResponse<typeof article> = {
      success: true,
      data: article,
    };

    return Response.json(response);
  } catch (error) {
    console.error("Error updating article:", error);

    // Zod validation error
    if (error instanceof ZodError) {
      const zodError = error as ZodError;
      const response: ApiResponse<never> = {
        success: false,
        error: {
          code: ErrorCode.INVALID_PARAMS,
          message: "Validation failed",
          details: zodError.issues.map((e) => ({
            field: e.path.join("."),
            message: e.message,
          })),
        },
      };
      return Response.json(response, { status: 400 });
    }

    // Check if it's a "record not found" error
    if ((error as { code?: string })?.code === "P2025") {
      const response: ApiResponse<never> = {
        success: false,
        error: {
          code: ErrorCode.NOT_FOUND,
          message: "Article not found",
        },
      };
      return Response.json(response, { status: 404 });
    }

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

// DELETE - Delete article
export async function DELETE(request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;

    // First, get the article to retrieve the cover image URL
    const article = await db.article.findUnique({
      where: { slug },
      select: { coverImage: true, id: true },
    });

    if (!article) {
      const response: ApiResponse<never> = {
        success: false,
        error: {
          code: ErrorCode.NOT_FOUND,
          message: "Article not found",
        },
      };
      return Response.json(response, { status: 404 });
    }

    // Delete cover image from storage
    await deleteStorageImage(article.coverImage);

    // Delete the record from database
    await db.article.delete({
      where: { slug },
    });

    const response: ApiResponse<{ id: string }> = {
      success: true,
      data: { id: article.id },
    };

    return Response.json(response);
  } catch (error) {
    console.error("Error deleting article:", error);

    // Check if it's a "record not found" error
    if ((error as { code?: string })?.code === "P2025") {
      const response: ApiResponse<never> = {
        success: false,
        error: {
          code: ErrorCode.NOT_FOUND,
          message: "Article not found",
        },
      };
      return Response.json(response, { status: 404 });
    }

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
