import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ErrorCode } from "@/enums/error-code";
import type { ApiResponse } from "@/types/api-response";
import { createDestinationSchema, type CreateDestinationInput } from "@/schema/destination";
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

    const destinations = await db.destination.findMany({
      where,
      include: {
        category: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const response: ApiResponse<typeof destinations> = {
      success: true,
      data: destinations,
      meta: {
        count: destinations.length,
      },
    };

    return Response.json(response);
  } catch (error) {
    console.error("Error fetching destinations:", error);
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

// POST - Create new destination
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate with Zod
    const validatedData: CreateDestinationInput = createDestinationSchema.parse(body);

    // Extract recommendations
    const { recommendations, ...destinationData } = validatedData;

    // Build data object, conditionally including categoryId
    const createData: any = {
      title: destinationData.title,
      description: destinationData.description,
      location: destinationData.location,
      imageUrl: destinationData.imageUrl,
      content: destinationData.content,
      published: destinationData.published ?? true,
    };

    if (destinationData.categoryId) {
      createData.categoryId = destinationData.categoryId;
    }

    // Generate slug
    const slug = await generateSlug(destinationData.title, { table: 'destination' });
    createData.slug = slug;

    // Create destination
    const destination = await db.destination.create({
      data: createData,
      include: {
        category: true,
      },
    });

    // Create recommendations if provided
    if (recommendations && recommendations.length > 0) {
      await db.recommendation.createMany({
        data: recommendations.map((rec) => ({
          sourceType: "Destination",
          sourceId: destination.id,
          targetType: rec.targetType,
          targetId: rec.targetId,
          position: rec.position,
        })),
      });
    }

    const response: ApiResponse<typeof destination> = {
      success: true,
      data: destination,
    };

    return Response.json(response, { status: 201 });
  } catch (error) {
    console.error("Error creating destination:", error);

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
