import { z } from "zod";

export const createScheduleSchema = z.object({
  packageId: z.string().uuid("Invalid package ID format"),
  date: z.string().min(1, "Date is required"),
  status: z.enum(["AVAILABLE", "FULL"]).optional(),
  hasSeat: z.boolean().optional(),
  notes: z.string().optional(),
});

export const updateScheduleSchema = z.object({
  packageId: z.string().uuid("Invalid package ID format").optional(),
  date: z.string().min(1, "Date is required").optional(),
  status: z.enum(["AVAILABLE", "FULL"]).optional(),
  hasSeat: z.boolean().optional(),
  notes: z.string().optional(),
});

export type CreateScheduleInput = z.infer<typeof createScheduleSchema>;
export type UpdateScheduleInput = z.infer<typeof updateScheduleSchema>;
