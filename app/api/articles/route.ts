import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ErrorCode } from "@/enums/error-code";
import type { ApiResponse } from "@/types/api-response";
import { createArticleSchema, type CreateArticleInput } from "@/schema/article";
import { ZodError } from "zod";
import { generateSlug } from "@/lib/slug";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get("search") || undefined;
    const categoryId = searchParams.get("category") || undefined;
    const published = searchParams.get("published") || undefined;

    const where: Record<string, unknown> = {};

    if (search) {
      where.title = { contains: search, mode: "insensitive" as const };
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (published !== undefined) {
      where.published = published === "true";
    }

    const articles = await db.article.findMany({
      where,
      include: {
        category: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const response: ApiResponse<typeof articles> = {
      success: true,
      data: articles,
      meta: {
        count: articles.length,
      },
    };

    return Response.json(response);
  } catch (error) {
    console.error("Error fetching articles:", error);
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

// POST - Create new article
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate with Zod
    const validatedData: CreateArticleInput = createArticleSchema.parse(body);

    // Extract recommendations
    const { recommendations, ...articleData } = validatedData;

    // Build data object, conditionally including categoryId
    const createData: any = {
      title: articleData.title,
      description: articleData.description,
      readTime: articleData.readTime,
      author: articleData.author,
      coverImage: articleData.coverImage,
      content: articleData.content,
      published: articleData.published ?? true,
      publishedAt: articleData.publishedAt,
    };

    if (articleData.categoryId) {
      createData.categoryId = articleData.categoryId;
    }

    // Generate slug
    const slug = await generateSlug(articleData.title, { table: 'article' });
    createData.slug = slug;

    const article = await db.article.create({
      data: createData,
      include: {
        category: true,
      },
    });

    // Create recommendations if provided
    if (recommendations && recommendations.length > 0) {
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

    const response: ApiResponse<typeof article> = {
      success: true,
      data: article,
    };

    return Response.json(response, { status: 201 });
  } catch (error) {
    console.error("Error creating article:", error);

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

    // Check if it's a foreign key constraint error
    if ((error as { code?: string })?.code === "P2003") {
      const response: ApiResponse<never> = {
        success: false,
        error: {
          code: ErrorCode.INVALID_PARAMS,
          message: "Invalid category ID",
        },
      };
      return Response.json(response, { status: 400 });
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
