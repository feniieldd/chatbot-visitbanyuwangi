import { NextRequest } from "next/server";
import { supabaseServer } from "@/lib/supabase";
import { ErrorCode } from "@/enums/error-code";
import type { ApiResponse } from "@/types/api-response";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const path = (formData.get("path") as string) || "uploads";

    if (!file) {
      const response: ApiResponse<never> = {
        success: false,
        error: {
          code: ErrorCode.INVALID_PARAMS,
          message: "File wajib diisi",
        },
      };
      return Response.json(response, { status: 400 });
    }

    // Validate file type
    if (!file.type.startsWith("image/")) {
      const response: ApiResponse<never> = {
        success: false,
        error: {
          code: ErrorCode.INVALID_PARAMS,
          message: "Hanya file gambar yang diperbolehkan",
        },
      };
      return Response.json(response, { status: 400 });
    }

    // Validate file size (5MB max)
    const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
    if (file.size > MAX_FILE_SIZE) {
      const response: ApiResponse<never> = {
        success: false,
        error: {
          code: ErrorCode.INVALID_PARAMS,
          message: "Ukuran file terlalu besar. Maksimal 5MB.",
        },
      };
      return Response.json(response, { status: 400 });
    }

    // Generate unique filename
    const fileExt = file.name.split(".").pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 15)}.${fileExt}`;
    const filePath = `${path}/${fileName}`;

    // Convert File to ArrayBuffer for Supabase
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Upload to Supabase Storage
    const { data: uploadData, error: uploadError } = await supabaseServer.storage
      .from("images")
      .upload(filePath, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      console.error("Error uploading file:", uploadError);
      const response: ApiResponse<never> = {
        success: false,
        error: {
          code: ErrorCode.INTERNAL_ERROR,
          message: uploadError.message || "Failed to upload file",
        },
      };
      return Response.json(response, { status: 500 });
    }

    // Get public URL
    const { data: urlData } = supabaseServer.storage
      .from("images")
      .getPublicUrl(filePath);

    const response: ApiResponse<{ url: string; path: string }> = {
      success: true,
      data: {
        url: urlData.publicUrl,
        path: filePath,
      },
    };

    return Response.json(response);
  } catch (error) {
    console.error("Error uploading file:", error);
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

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const path = searchParams.get("path");

    if (!path) {
      const response: ApiResponse<never> = {
        success: false,
        error: {
          code: ErrorCode.INVALID_PARAMS,
          message: "Path is required",
        },
      };
      return Response.json(response, { status: 400 });
    }

    // Delete from Supabase Storage
    const { error: deleteError } = await supabaseServer.storage
      .from("images")
      .remove([path]);

    if (deleteError) {
      console.error("Error deleting file:", deleteError);
      const response: ApiResponse<never> = {
        success: false,
        error: {
          code: ErrorCode.INTERNAL_ERROR,
          message: "Failed to delete file",
        },
      };
      return Response.json(response, { status: 500 });
    }

    const response: ApiResponse<{ success: boolean }> = {
      success: true,
      data: {
        success: true,
      },
    };

    return Response.json(response);
  } catch (error) {
    console.error("Error deleting file:", error);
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
