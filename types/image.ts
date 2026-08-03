export type ImageFile = {
  name: string;
  url: string;
  size: number;
  updated_at: string;
};

export type ImagesListResponse = {
  images: ImageFile[];
  total: number;
  folder: string;
  hasMore: boolean;
};

export type UploadImageResponse = {
  url: string;
  path: string;
};

export type UploadImageVariables = {
  file: File;
  path?: string;
};

export type DeleteImageVariables = {
  path: string;
};

export type UseImagesOptions = {
  folder?: string;
  limit?: number;
  offset?: number;
  search?: string;
  enabled?: boolean;
};
