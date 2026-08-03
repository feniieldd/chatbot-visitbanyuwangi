import { db } from "@/lib/db";
import { ErrorCode } from "@/enums/error-code";
import type { ApiResponse } from "@/types/api-response";
import { createGalleryCategorySchema, type CreateGalleryCategoryInput } from "@/schema/category";
import { ZodError } from "zod";

export async function GET() {
  try {
    const categories = await db.galleryCategory.findMany({
      orderBy: {
        name: "asc",
      },
    });

    const response: ApiResponse<typeof categories> = {
      success: true,
      data: categories,
      meta: {
        count: categories.length,
      },
    };

    return Response.json(response);
  } catch (error) {
    console.error("Error fetching gallery categories:", error);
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

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const validatedData: CreateGalleryCategoryInput = createGalleryCategorySchema.parse(body);

    const category = await db.galleryCategory.create({
      data: validatedData,
    });

    const response: ApiResponse<typeof category> = {
      success: true,
      data: category,
    };

    return Response.json(response, { status: 201 });
  } catch (error) {
    console.error("Error creating gallery category:", error);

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
