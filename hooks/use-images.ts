import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { ApiResponse } from "@/types/api-response";
import type { ImageFile, UseImagesOptions } from "@/types/image";

type ImagesListResponse = {
  images: ImageFile[];
  total: number;
  folder: string;
  hasMore: boolean;
};

export function useImages({
  folder = "general",
  limit = 50,
  offset = 0,
  search,
  enabled = true,
}: UseImagesOptions = {}) {
  const params = new URLSearchParams();
  params.set("folder", folder);
  if (limit) params.set("limit", String(limit));
  if (offset) params.set("offset", String(offset));
  if (search) params.set("search", search);

  return useQuery({
    queryKey: ["images", folder, limit, offset, search],
    queryFn: async () => {
      const response = await api.get<ApiResponse<ImagesListResponse>>(
        `/images?${params.toString()}`
      );

      if (!response.success) {
        throw new Error(response.error?.message || "Failed to fetch images");
      }

      return response.data;
    },
    enabled,
  });
}
