import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ErrorCode } from "@/enums/error-code";
import type { ApiResponse } from "@/types/api-response";
import { updateTestimonialSchema, type UpdateTestimonialInput } from "@/schema/testimonial";
import { ZodError } from "zod";

type RouteContext = {
  params: Promise<{ id: string }>;
};

// GET - Get single testimonial by ID
export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;

    const testimonial = await db.testimonial.findUnique({
      where: { id },
    });

    if (!testimonial) {
      const response: ApiResponse<never> = {
        success: false,
        error: {
          code: ErrorCode.NOT_FOUND,
          message: "Testimonial not found",
        },
      };
      return Response.json(response, { status: 404 });
    }

    const response: ApiResponse<typeof testimonial> = {
      success: true,
      data: testimonial,
    };

    return Response.json(response);
  } catch (error) {
    console.error("Error fetching testimonial:", error);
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

// PUT - Update testimonial by ID
export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;

    // Check if testimonial exists
    const existingTestimonial = await db.testimonial.findUnique({
      where: { id },
    });

    if (!existingTestimonial) {
      const response: ApiResponse<never> = {
        success: false,
        error: {
          code: ErrorCode.NOT_FOUND,
          message: "Testimonial not found",
        },
      };
      return Response.json(response, { status: 404 });
    }

    const body = await request.json();

    // Validate with Zod
    const validatedData: UpdateTestimonialInput = updateTestimonialSchema.parse(body);

    // Update testimonial
    const testimonial = await db.testimonial.update({
      where: { id },
      data: validatedData,
    });

    const response: ApiResponse<typeof testimonial> = {
      success: true,
      data: testimonial,
    };

    return Response.json(response);
  } catch (error) {
    console.error("Error updating testimonial:", error);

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

// DELETE - Delete testimonial by ID
export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;

    // Check if testimonial exists
    const existingTestimonial = await db.testimonial.findUnique({
      where: { id },
    });

    if (!existingTestimonial) {
      const response: ApiResponse<never> = {
        success: false,
        error: {
          code: ErrorCode.NOT_FOUND,
          message: "Testimonial not found",
        },
      };
      return Response.json(response, { status: 404 });
    }

    // Delete testimonial
    await db.testimonial.delete({
      where: { id },
    });

    const response: ApiResponse<{ id: string }> = {
      success: true,
      data: { id },
    };

    return Response.json(response);
  } catch (error) {
    console.error("Error deleting testimonial:", error);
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
