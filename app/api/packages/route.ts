import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ErrorCode } from "@/enums/error-code";
import type { ApiResponse } from "@/types/api-response";
import { createPackageSchema, type CreatePackageInput } from "@/schema/package";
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

    const orderBy = categoryId
      ? [
          { sortOrder: "asc" as const },
          { createdAt: "desc" as const },
        ]
      : [{ createdAt: "desc" as const }];

    const packages = await db.package.findMany({
      where,
      include: {
        category: true,
      },
      orderBy,
    });

    const response: ApiResponse<typeof packages> = {
      success: true,
      data: packages,
      meta: {
        count: packages.length,
      },
    };

    return Response.json(response);
  } catch (error) {
    console.error("Error fetching packages:", error);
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

// POST - Create new package
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate with Zod
    const validatedData: CreatePackageInput = createPackageSchema.parse(body);

    // Extract recommendations
    const { recommendations, ...packageData } = validatedData;

    // Build data object, only include defined values
    const createData: any = {
      title: packageData.title,
      description: packageData.description,
      duration: packageData.duration,
      price: packageData.price,
      imageUrl: packageData.imageUrl,
      content: packageData.content,
      sortOrder: packageData.sortOrder ?? 0,
      published: packageData.published ?? true,
    };

    // Only include categoryId if provided
    if (packageData.categoryId) {
      createData.categoryId = packageData.categoryId;
    }

    // Only include priceDisplay if provided and not empty
    if (packageData.priceDisplay !== undefined && packageData.priceDisplay !== "") {
      createData.priceDisplay = packageData.priceDisplay;
    }

    // Generate slug
    const slug = await generateSlug(packageData.title, { table: 'package' });
    createData.slug = slug;

    // Create package
    const packageDataResult = await db.package.create({
      data: createData,
      include: {
        category: true,
      },
    });

    // Create recommendations if provided
    if (recommendations && recommendations.length > 0) {
      await db.recommendation.createMany({
        data: recommendations.map((rec) => ({
          sourceType: "Package",
          sourceId: packageDataResult.id,
          targetType: rec.targetType,
          targetId: rec.targetId,
          position: rec.position,
        })),
      });
    }

    const response: ApiResponse<typeof packageDataResult> = {
      success: true,
      data: packageDataResult,
    };

    return Response.json(response, { status: 201 });
  } catch (error) {
    console.error("Error creating package:", error);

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
