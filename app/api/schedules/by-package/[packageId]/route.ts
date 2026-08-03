import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ErrorCode } from "@/enums/error-code";
import type { ApiResponse } from "@/types/api-response";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ packageId: string }> }
) {
  try {
    const { packageId } = await params;
    const searchParams = request.nextUrl.searchParams;
    const month = searchParams.get("month") || undefined;
    const year = searchParams.get("year") || undefined;
    const status = searchParams.get("status") || undefined;

    const where: Record<string, unknown> = {
      packageId,
    };

    // Filter by month/year if provided
    if (month && year) {
      const startDate = new Date(parseInt(year), parseInt(month) - 1, 1);
      const endDate = new Date(parseInt(year), parseInt(month), 0, 23, 59, 59);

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
    console.error("Error fetching package schedules:", error);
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
