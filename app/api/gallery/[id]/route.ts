import { db } from "@/lib/db";
import { ErrorCode } from "@/enums/error-code";
import type { ApiResponse } from "@/types/api-response";
import { updateGalleryItemSchema, type UpdateGalleryItemInput } from "@/schema/gallery";
import { ZodError } from "zod";
import { deleteStorageImage } from "@/lib/storage";

type RouteContext = {
  params: Promise<{ id: string }>;
};

// GET - Get gallery item by ID
export async function GET(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;

    const galleryItem = await db.galleryItem.findUnique({
      where: { id },
      include: {
        category: true,
      },
    });

    if (!galleryItem) {
      const response: ApiResponse<never> = {
        success: false,
        error: {
          code: ErrorCode.NOT_FOUND,
          message: "Gallery item not found",
        },
      };
      return Response.json(response, { status: 404 });
    }

    const response: ApiResponse<typeof galleryItem> = {
      success: true,
      data: galleryItem,
    };

    return Response.json(response);
  } catch (error) {
    console.error("Error fetching gallery item:", error);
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

// PUT - Update gallery item (order only)
export async function PUT(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = await request.json();

    // Validate with Zod - only order field
    const validatedData: UpdateGalleryItemInput = updateGalleryItemSchema.parse(body);

    const galleryItem = await db.galleryItem.update({
      where: { id },
      data: validatedData,
      include: {
        category: true,
      },
    });

    const response: ApiResponse<typeof galleryItem> = {
      success: true,
      data: galleryItem,
    };

    return Response.json(response);
  } catch (error) {
    console.error("Error updating gallery item:", error);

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
          message: "Gallery item not found",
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

// DELETE - Delete gallery item
export async function DELETE(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;

    // First, get the gallery item to retrieve the image URL
    const galleryItem = await db.galleryItem.findUnique({
      where: { id },
      select: { url: true },
    });

    if (!galleryItem) {
      const response: ApiResponse<never> = {
        success: false,
        error: {
          code: ErrorCode.NOT_FOUND,
          message: "Gallery item not found",
        },
      };
      return Response.json(response, { status: 404 });
    }

    // Delete image from storage
    await deleteStorageImage(galleryItem.url);

    // Delete the record from database
    await db.galleryItem.delete({
      where: { id },
    });

    const response: ApiResponse<{ id: string }> = {
      success: true,
      data: { id },
    };

    return Response.json(response);
  } catch (error) {
    console.error("Error deleting gallery item:", error);

    // Check if it's a "record not found" error
    if ((error as { code?: string })?.code === "P2025") {
      const response: ApiResponse<never> = {
        success: false,
        error: {
          code: ErrorCode.NOT_FOUND,
          message: "Gallery item not found",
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
