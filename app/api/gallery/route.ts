import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ErrorCode } from "@/enums/error-code";
import type { ApiResponse } from "@/types/api-response";
import { createGalleryItemSchema, type CreateGalleryItemInput } from "@/schema/gallery";
import { ZodError } from "zod";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const categoryId = searchParams.get("category") || undefined;
    const search = searchParams.get("search") || undefined;

    const where: Record<string, unknown> = {};

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" as const } },
        { description: { contains: search, mode: "insensitive" as const } },
      ];
    }

    const galleryItems = await db.galleryItem.findMany({
      where,
      include: {
        category: true,
      },
      orderBy: {
        order: "asc",
      },
    });

    const response: ApiResponse<typeof galleryItems> = {
      success: true,
      data: galleryItems,
      meta: {
        count: galleryItems.length,
      },
    };

    return Response.json(response);
  } catch (error) {
    console.error("Error fetching gallery items:", error);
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

// POST - Create new gallery item
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate with Zod
    const validatedData: CreateGalleryItemInput = createGalleryItemSchema.parse(body);

    const galleryItem = await db.galleryItem.create({
      data: {
        url: validatedData.url,
        title: validatedData.title,
        description: validatedData.description,
        categoryId: validatedData.categoryId,
        order: validatedData.order ?? 0,
      },
      include: {
        category: true,
      },
    });

    const response: ApiResponse<typeof galleryItem> = {
      success: true,
      data: galleryItem,
    };

    return Response.json(response, { status: 201 });
  } catch (error) {
    console.error("Error creating gallery item:", error);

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
