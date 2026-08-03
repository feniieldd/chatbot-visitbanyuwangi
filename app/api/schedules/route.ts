import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ErrorCode } from "@/enums/error-code";
import type { ApiResponse } from "@/types/api-response";
import { createScheduleSchema, type CreateScheduleInput } from "@/schema/schedule";
import { ZodError } from "zod";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const packageId = searchParams.get("packageId") || undefined;
    const month = searchParams.get("month");
    const year = searchParams.get("year");
    const status = searchParams.get("status");

    // Validate status
    if (status && status !== "AVAILABLE" && status !== "FULL") {
      const response: ApiResponse<never> = {
        success: false,
        error: {
          code: ErrorCode.INVALID_PARAMS,
          message: "Invalid status. Must be 'AVAILABLE' or 'FULL'",
        },
      };
      return Response.json(response, { status: 400 });
    }

    // Validate month
    if (month) {
      const monthNum = parseInt(month, 10);
      if (isNaN(monthNum) || monthNum < 1 || monthNum > 12) {
        const response: ApiResponse<never> = {
          success: false,
          error: {
            code: ErrorCode.INVALID_PARAMS,
            message: "Invalid month. Must be between 1 and 12",
          },
        };
        return Response.json(response, { status: 400 });
      }
    }

    // Validate year
    if (year) {
      const yearNum = parseInt(year, 10);
      const currentYear = new Date().getFullYear();
      if (isNaN(yearNum) || yearNum < currentYear - 1 || yearNum > currentYear + 10) {
        const response: ApiResponse<never> = {
          success: false,
          error: {
            code: ErrorCode.INVALID_PARAMS,
            message: `Invalid year. Must be between ${currentYear - 1} and ${currentYear + 10}`,
          },
        };
        return Response.json(response, { status: 400 });
      }
    }

    const where: Record<string, unknown> = {};

    if (packageId) {
      where.packageId = packageId;
    }

    // Filter by month/year if provided
    if (month && year) {
      const monthNum = parseInt(month, 10);
      const yearNum = parseInt(year, 10);
      const startDate = new Date(yearNum, monthNum - 1, 1);
      const endDate = new Date(yearNum, monthNum, 0, 23, 59, 59);

      where.date = {
        gte: startDate,
        lte: endDate,
      };
    }

    if (status) {
      where.status = status;
    }

    const schedules = await db.tripSchedule.findMany({
      where,
      include: {
        package: {
          include: {
            category: true,
          },
        },
      },
      orderBy: {
        date: "asc",
      },
    });

    const response: ApiResponse<typeof schedules> = {
      success: true,
      data: schedules,
      meta: {
        count: schedules.length,
      },
    };

    return Response.json(response);
  } catch (error) {
    console.error("Error fetching schedules:", error);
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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const validatedData: CreateScheduleInput = createScheduleSchema.parse(body);

    // Parse date and set time to midnight
    const scheduleDate = new Date(validatedData.date);
    scheduleDate.setHours(0, 0, 0, 0);

    // Check if schedule already exists for this package on this date
    const existingSchedule = await db.tripSchedule.findFirst({
      where: {
        packageId: validatedData.packageId,
        date: scheduleDate,
      },
    });

    if (existingSchedule) {
      const response: ApiResponse<never> = {
        success: false,
        error: {
          code: ErrorCode.INVALID_PARAMS,
          message: "Schedule already exists for this package on this date",
        },
      };
      return Response.json(response, { status: 400 });
    }

    const schedule = await db.tripSchedule.create({
      data: {
        packageId: validatedData.packageId,
        date: scheduleDate,
        status: validatedData.status || "AVAILABLE",
        hasSeat: validatedData.hasSeat ?? true,
        notes: validatedData.notes,
      },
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

    return Response.json(response, { status: 201 });
  } catch (error) {
    console.error("Error creating schedule:", error);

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

    if ((error as { code?: string })?.code === "P2003") {
      const response: ApiResponse<never> = {
        success: false,
        error: {
          code: ErrorCode.INVALID_PARAMS,
          message: "Invalid package ID",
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
