import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ErrorCode } from "@/enums/error-code";
import type { ApiResponse } from "@/types/api-response";
import { createTestimonialSchema, type CreateTestimonialInput } from "@/schema/testimonial";
import { ZodError } from "zod";

// GET - List all testimonials
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const rating = searchParams.get("rating") || undefined;
    const position = searchParams.get("position") || undefined;

    const where: Record<string, unknown> = {};

    if (rating) {
      const ratingNum = parseInt(rating, 10);
      if (!isNaN(ratingNum) && ratingNum >= 1 && ratingNum <= 5) {
        where.rating = ratingNum;
      }
    }

    if (position) {
      where.position = { contains: position, mode: "insensitive" as const };
    }

    const testimonials = await db.testimonial.findMany({
      where,
      orderBy: {
        createdAt: "desc",
      },
    });

    const response: ApiResponse<typeof testimonials> = {
      success: true,
      data: testimonials,
      meta: {
        count: testimonials.length,
      },
    };

    return Response.json(response);
  } catch (error) {
    console.error("Error fetching testimonials:", error);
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

// POST - Create new testimonial
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate with Zod
    const validatedData: CreateTestimonialInput = createTestimonialSchema.parse(body);

    // Create testimonial
    const testimonial = await db.testimonial.create({
      data: {
        name: validatedData.name,
        avatar: validatedData.avatar,
        rating: validatedData.rating,
        comment: validatedData.comment,
        position: validatedData.position,
      },
    });

    const response: ApiResponse<typeof testimonial> = {
      success: true,
      data: testimonial,
    };

    return Response.json(response, { status: 201 });
  } catch (error) {
    console.error("Error creating testimonial:", error);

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
