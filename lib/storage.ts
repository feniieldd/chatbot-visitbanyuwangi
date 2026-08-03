import { supabase } from './supabase';

const STORAGE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL)
  : null;

/**
 * Extract the file path from a Supabase Storage URL
 * Example: https://xxx.supabase.co/storage/v1/object/public/images/gallery/image.jpg
 * Returns: gallery/image.jpg
 */
export function extractStoragePath(imageUrl: string | null): string | null {
  if (!imageUrl || !STORAGE_URL) return null;

  try {
    const url = new URL(imageUrl);
    const pathParts = url.pathname.split('/');

    // Find the index of 'object' in the path
    const objectIndex = pathParts.indexOf('object');
    if (objectIndex === -1 || objectIndex + 2 >= pathParts.length) {
      return null;
    }

    // Path after object/public/{bucket}/path/to/file
    const bucketName = pathParts[objectIndex + 2];
    const filePath = pathParts.slice(objectIndex + 3).join('/');

    return `${bucketName}/${filePath}`;
  } catch {
    return null;
  }
}

/**
 * Delete an image from Supabase Storage
 * @param imageUrl - The full URL of the image to delete
 * @returns true if deleted successfully, false otherwise
 */
export async function deleteStorageImage(imageUrl: string | null): Promise<boolean> {
  const path = extractStoragePath(imageUrl);
  if (!path) return false;

  try {
    // Extract bucket name from path (first segment)
    const [bucket, ...filePathParts] = path.split('/');
    const filePath = filePathParts.join('/');

    const { error } = await supabase.storage.from(bucket).remove([filePath]);

    if (error) {
      console.error('Error deleting image from storage:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error deleting image from storage:', error);
    return false;
  }
}
