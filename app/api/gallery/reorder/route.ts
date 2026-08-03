import { db } from "@/lib/db";
import { ErrorCode } from "@/enums/error-code";
import type { ApiResponse } from "@/types/api-response";
import { ZodError } from "zod";
import { z } from "zod";

const reorderItemSchema = z.object({
  id: z.string(),
  order: z.number(),
});

const reorderSchema = z.object({
  items: z.array(reorderItemSchema),
});

type ReorderInput = z.infer<typeof reorderSchema>;

// POST - Reorder gallery items
export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Validate with Zod
    const validatedData: ReorderInput = reorderSchema.parse(body);

    // Update each item's order using a transaction
    await db.$transaction(
      validatedData.items.map((item) =>
        db.galleryItem.update({
          where: { id: item.id },
          data: { order: item.order },
        })
      )
    );

    const response: ApiResponse<{ success: true }> = {
      success: true,
      data: { success: true },
    };

    return Response.json(response);
  } catch (error) {
    console.error("Error reordering gallery items:", error);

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
