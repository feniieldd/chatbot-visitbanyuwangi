import { db } from "@/lib/db";
import { ErrorCode } from "@/enums/error-code";
import type { ApiResponse } from "@/types/api-response";
import { updateDestinationSchema, type UpdateDestinationInput } from "@/schema/destination";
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

// GET - Get destination by slug with recommendations
export async function GET(request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;

    const destination = await db.destination.findUnique({
      where: { slug },
      include: {
        category: true,
      },
    });

    if (!destination) {
      const response: ApiResponse<never> = {
        success: false,
        error: {
          code: ErrorCode.NOT_FOUND,
          message: "Destination not found",
        },
      };
      return Response.json(response, { status: 404 });
    }

    // Fetch recommendations where this destination is the source (what it recommends)
    const recommendations = await db.recommendation.findMany({
      where: {
        sourceType: "Destination",
        sourceId: destination.id,
      },
      orderBy: {
        position: "asc",
      },
    });

    // Fetch actual source entities based on sourceType
    const recommendationsWithSources: RecommendationWithSource[] = await Promise.all(
      recommendations.map(async (rec) => {
        let source: Record<string, unknown> | undefined;

        switch (rec.sourceType) {
          case "Package":
            source = await db.package.findUnique({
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
          case "Destination":
            source = await db.destination.findUnique({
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

    const response: ApiResponse<typeof destination & { recommendations: typeof recommendationsWithSources }> = {
      success: true,
      data: {
        ...destination,
        recommendations: recommendationsWithSources,
      } as unknown as typeof destination & { recommendations: typeof recommendationsWithSources },
    };

    return Response.json(response);
  } catch (error) {
    console.error("Error fetching destination:", error);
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

// PUT - Update destination
export async function PUT(request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const body = await request.json();

    // Validate with Zod
    const validatedData: UpdateDestinationInput = updateDestinationSchema.parse(body);

    // Extract recommendations
    const { recommendations, ...destinationData } = validatedData;

    // Update destination
    const destination = await db.destination.update({
      where: { slug },
      data: destinationData,
      include: {
        category: true,
      },
    });

    // Handle recommendations if provided
    if (recommendations !== undefined) {
      // Delete old recommendations where this destination is the source (what it recommends)
      await db.recommendation.deleteMany({
        where: {
          sourceType: "Destination",
          sourceId: destination.id,
        },
      });

      // Create new recommendations
      if (recommendations.length > 0) {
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
    }

    const response: ApiResponse<typeof destination> = {
      success: true,
      data: destination,
    };

    return Response.json(response);
  } catch (error) {
    console.error("Error updating destination:", error);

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
          message: "Destination not found",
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

// DELETE - Delete destination
export async function DELETE(request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;

    // First, get the destination to retrieve the image URL
    const destination = await db.destination.findUnique({
      where: { slug },
      select: { imageUrl: true, id: true },
    });

    if (!destination) {
      const response: ApiResponse<never> = {
        success: false,
        error: {
          code: ErrorCode.NOT_FOUND,
          message: "Destination not found",
        },
      };
      return Response.json(response, { status: 404 });
    }

    // Delete image from storage
    await deleteStorageImage(destination.imageUrl);

    // Delete the record from database
    await db.destination.delete({
      where: { slug },
    });

    const response: ApiResponse<{ id: string }> = {
      success: true,
      data: { id: destination.id },
    };

    return Response.json(response);
  } catch (error) {
    console.error("Error deleting destination:", error);

    // Check if it's a "record not found" error
    if ((error as { code?: string })?.code === "P2025") {
      const response: ApiResponse<never> = {
        success: false,
        error: {
          code: ErrorCode.NOT_FOUND,
          message: "Destination not found",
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
