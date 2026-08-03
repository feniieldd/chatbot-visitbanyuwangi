import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ErrorCode } from "@/enums/error-code";
import type { ApiResponse } from "@/types/api-response";
import { updateScheduleSchema, type UpdateScheduleInput } from "@/schema/schedule";
import { ZodError } from "zod";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const schedule = await db.tripSchedule.findUnique({
      where: { id },
      include: {
        package: {
          include: {
            category: true,
          },
        },
      },
    });

    if (!schedule) {
      const response: ApiResponse<never> = {
        success: false,
        error: {
          code: ErrorCode.NOT_FOUND,
          message: "Schedule not found",
        },
      };
      return Response.json(response, { status: 404 });
    }

    const response: ApiResponse<typeof schedule> = {
      success: true,
      data: schedule,
    };

    return Response.json(response);
  } catch (error) {
    console.error("Error fetching schedule:", error);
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

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const validatedData: UpdateScheduleInput = updateScheduleSchema.parse(body);

    // Check if schedule exists
    const existingSchedule = await db.tripSchedule.findUnique({
      where: { id },
    });

    if (!existingSchedule) {
      const response: ApiResponse<never> = {
        success: false,
        error: {
          code: ErrorCode.NOT_FOUND,
          message: "Schedule not found",
        },
      };
      return Response.json(response, { status: 404 });
    }

    // Build update data object
    const updateData: any = {};

    if (validatedData.packageId !== undefined) {
      updateData.packageId = validatedData.packageId;
    }

    if (validatedData.date !== undefined) {
      const scheduleDate = new Date(validatedData.date);
      scheduleDate.setHours(0, 0, 0, 0);
      updateData.date = scheduleDate;
    }

    if (validatedData.status !== undefined) {
      updateData.status = validatedData.status;
    }

    if (validatedData.hasSeat !== undefined) {
      updateData.hasSeat = validatedData.hasSeat;
    }

    if (validatedData.notes !== undefined) {
      updateData.notes = validatedData.notes;
    }

    const schedule = await db.tripSchedule.update({
      where: { id },
      data: updateData,
      include: {
        package: {
          include: {
            category: true,
          },
        },
      },
    });

    const response: ApiResponse<typeof schedule> = {
      success: true,
      data: schedule,
    };

    return Response.json(response);
  } catch (error) {
    console.error("Error updating schedule:", error);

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
          message: "Schedule not found",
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

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Check if schedule exists
    const existingSchedule = await db.tripSchedule.findUnique({
      where: { id },
    });

    if (!existingSchedule) {
      const response: ApiResponse<never> = {
        success: false,
        error: {
          code: ErrorCode.NOT_FOUND,
          message: "Schedule not found",
        },
      };
      return Response.json(response, { status: 404 });
    }

    await db.tripSchedule.delete({
      where: { id },
    });

    const response: ApiResponse<{ id: string }> = {
      success: true,
      data: { id },
    };

    return Response.json(response);
  } catch (error) {
    console.error("Error deleting schedule:", error);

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
