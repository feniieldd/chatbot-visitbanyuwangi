import { ErrorCode } from "@/enums/error-code";

export type ValidationError = {
  field: string;
  message: string;
};

export type ApiError = {
  code: ErrorCode;
  message: string;
  details?: ValidationError[];
};

export type ApiResponse<T> =
  | { success: true; data: T; meta?: { count: number } }
  | { success: false; error: ApiError };
