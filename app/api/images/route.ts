import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase";
import { ErrorCode } from "@/enums/error-code";
import type { ApiResponse } from "@/types/api-response";
import type { ImageFile } from "@/types/image";

interface ListResponse {
  images: ImageFile[];
  total: number;
  folder: string;
  hasMore: boolean;
}

/**
 * GET /api/images?folder=general&limit=20&offset=0&search=name
 * List all images from a specific folder in Supabase Storage
 *
 * Query params:
 * - folder: Folder name (default: "general")
 * - limit: Number of items per page (default: 50, max: 100)
 * - offset: Number of items to skip (default: 0)
 * - search: Filter by file name (optional)
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const folder = searchParams.get("folder") || "general";
    const limit = Math.min(Number(searchParams.get("limit")) || 50, 100);
    const offset = Number(searchParams.get("offset")) || 0;
    const search = searchParams.get("search") || "";

    console.log("Fetching images from folder:", folder);

    // List all files in the specified folder
    const { data, error } = await supabaseServer.storage
      .from("images")
      .list(folder, {
        limit,
        offset,
        sortBy: { column: "name", order: "asc" },
      });

    if (error) {
      console.error("Error listing files:", error);
      const response: ApiResponse<never> = {
        success: false,
        error: {
          code: ErrorCode.INTERNAL_ERROR,
          message: error.message || "Failed to list images",
        },
      };
      return NextResponse.json(response, { status: 500 });
    }

    console.log("Files found:", data?.length || 0);

    // Filter only image files (not folders)
    // Folders have metadata.size === 0 and no mimetype
    let files = (data || []).filter((item) =>
      item.metadata?.mimetype?.startsWith("image/")
    );

    // Apply search filter if provided
    if (search) {
      const searchLower = search.toLowerCase();
      files = files.filter((file) =>
        file.name.toLowerCase().includes(searchLower)
      );
    }

    // Generate public URLs for each file
    const images: ImageFile[] = files.map((file) => {
      const filePath = folder ? `${folder}/${file.name}` : file.name;
      const { data: urlData } = supabaseServer.storage
        .from("images")
        .getPublicUrl(filePath);

      return {
        name: file.name,
        url: urlData.publicUrl,
        size: file.metadata?.size || 0,
        updated_at: file.updated_at || "",
      };
    });

    console.log("Processed images:", images.length);

    const response: ApiResponse<ListResponse> = {
      success: true,
      data: {
        images,
        total: images.length,
        folder,
        hasMore: images.length === limit,
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("Error listing images:", error);
    const response: ApiResponse<never> = {
      success: false,
      error: {
        code: ErrorCode.INTERNAL_ERROR,
        message: "Something went wrong",
      },
    };
    return NextResponse.json(response, { status: 500 });
  }
}
