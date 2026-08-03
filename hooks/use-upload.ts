import { useMutation, type UseMutationOptions } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { ApiResponse } from "@/types/api-response";

type UploadImageResponse = {
  url: string;
  path: string;
};

type UploadImageVariables = {
  file: File;
  path?: string;
};

type DeleteImageVariables = {
  path: string;
};

export function useUploadImage(
  options?: Omit<
    UseMutationOptions<UploadImageResponse, Error, UploadImageVariables>,
    "mutationFn"
  >
) {
  return useMutation<UploadImageResponse, Error, UploadImageVariables>({
    mutationFn: async ({ file, path = "uploads" }) => {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("path", path);

      const response = await api.upload<ApiResponse<UploadImageResponse>>(
        "/upload",
        formData
      );

      if (!response.success) {
        throw new Error(response.error?.message || "Failed to upload image");
      }

      return response.data;
    },
    ...options,
  });
}

export function useDeleteImage(
  options?: Omit<
    UseMutationOptions<void, Error, DeleteImageVariables>,
    "mutationFn"
  >
) {
  return useMutation<void, Error, DeleteImageVariables>({
    mutationFn: async ({ path }) => {
      const response = await api.deleteWithParams<ApiResponse<{ success: boolean }>>(
        "/upload",
        { path }
      );

      if (!response.success) {
        throw new Error(response.error?.message || "Failed to delete image");
      }
    },
    ...options,
  });
}
