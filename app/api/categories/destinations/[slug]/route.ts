import { db } from "@/lib/db";
import { ErrorCode } from "@/enums/error-code";
import type { ApiResponse } from "@/types/api-response";
import { updateDestinationCategorySchema, type UpdateDestinationCategoryInput } from "@/schema/category";
import { ZodError } from "zod";
import { deleteStorageImage } from "@/lib/storage";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

export async function GET(request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;

    const category = await db.destinationCategory.findUnique({
      where: { slug },
    });

    if (!category) {
      const response: ApiResponse<never> = {
        success: false,
        error: {
          code: ErrorCode.NOT_FOUND,
          message: "Category not found",
        },
      };
      return Response.json(response, { status: 404 });
    }

    const response: ApiResponse<typeof category> = {
      success: true,
      data: category,
    };

    return Response.json(response);
  } catch (error) {
    console.error("Error fetching category:", error);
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

export async function PUT(request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const body = await request.json();

    const validatedData: UpdateDestinationCategoryInput = updateDestinationCategorySchema.parse(body);

    const category = await db.destinationCategory.update({
      where: { slug },
      data: validatedData,
    });

    const response: ApiResponse<typeof category> = {
      success: true,
      data: category,
    };

    return Response.json(response);
  } catch (error) {
    console.error("Error updating category:", error);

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

    if ((error as { code?: string })?.code === "P2025") {
      const response: ApiResponse<never> = {
        success: false,
        error: {
          code: ErrorCode.NOT_FOUND,
          message: "Category not found",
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

export async function DELETE(request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;

    // First, get the category to retrieve the image URL
    const category = await db.destinationCategory.findUnique({
      where: { slug },
      select: { imageUrl: true, id: true },
    });

    if (!category) {
      const response: ApiResponse<never> = {
        success: false,
        error: {
          code: ErrorCode.NOT_FOUND,
          message: "Category not found",
        },
      };
      return Response.json(response, { status: 404 });
    }

    // Delete image from storage
    await deleteStorageImage(category.imageUrl);

    // Delete the record from database
    await db.destinationCategory.delete({
      where: { slug },
    });

    const response: ApiResponse<{ id: string }> = {
      success: true,
      data: { id: category.id },
    };

    return Response.json(response);
  } catch (error) {
    console.error("Error deleting category:", error);

    if ((error as { code?: string })?.code === "P2025") {
      const response: ApiResponse<never> = {
        success: false,
        error: {
          code: ErrorCode.NOT_FOUND,
          message: "Category not found",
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
