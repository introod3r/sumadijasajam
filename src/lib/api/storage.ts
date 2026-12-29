import { getPresignedUploadUrlFn, listMediaFilesFn, deleteMediaFileFn, deleteMediaFilesFn, createFolderFn } from "@/lib/api/s3";
import { supabase } from "@/integrations/supabase/client";

export interface MediaFile {
  id: string;
  name: string;
  url: string;
  size: number;
  type: string;
  isFolder?: boolean;
  created_at: string;
  variantCount?: number;
}

export interface MediaListMeta {
  flattened: boolean;
  hiddenVariantsCount: number;
  advmoFoldersCount: number;
  totalObjectsScanned: number;
  truncated: boolean;
}

export interface ListMediaOptions {
  flattenMonth?: boolean;
  hideWpThumbnails?: boolean;
  bypassCache?: boolean;
}

export function getFullMediaUrl(path: string | null | undefined): string {
  if (!path) return "";
  if (path.startsWith("http") || path.startsWith("/") || path.startsWith("data:")) return path;
  const base = (
    import.meta.env?.["VITE_MINIO_PUBLIC_URL"] ||
    (typeof process !== "undefined" ? process.env["MINIO_PUBLIC_URL"] : undefined) ||
    "https://s3.sumadijasajam.rs/wp-media"
  ).replace(/\/$/, "");
  return `${base}/${path}`;
}

export interface ImageOptimizeOptions {
  width: number;
  height?: number;
  quality?: number;
  format?: "webp" | "avif" | "jpeg";
}

/**
 * Generates a resized WebP URL via self-hosted imgproxy for MinIO S3 assets.
 * Falls back cleanly to the original URL when imgproxy is not configured or source is external.
 */
export function getOptimizedMediaUrl(
  path: string | null | undefined,
  options: ImageOptimizeOptions
): string {
  const fullUrl = getFullMediaUrl(path);
  if (!fullUrl) return "";

  const imgproxyBase = (
    import.meta.env.VITE_IMGPROXY_URL ||
    (typeof process !== "undefined" ? process.env["IMGPROXY_URL"] : undefined) ||
    ""
  ).replace(/\/$/, "");

  const minioBase = (
    import.meta.env.VITE_MINIO_PUBLIC_URL ||
    "https://s3.sumadijasajam.rs/wp-media"
  ).replace(/\/$/, "");

  let minioOrigin = "https://s3.sumadijasajam.rs";
  try {
    minioOrigin = new URL(minioBase).origin;
  } catch {
    minioOrigin = minioBase.split("/wp-media")[0];
  }

  // Only route whitelisted MinIO S3 assets through imgproxy
  if (!imgproxyBase || !fullUrl.startsWith(minioOrigin)) {
    return fullUrl;
  }

  const width = Math.max(1, Math.round(options.width));
  const height = options.height ? Math.max(1, Math.round(options.height)) : 0;
  const quality = options.quality ?? 78;
  const format = options.format ?? "webp";

  return `${imgproxyBase}/insecure/rs:fit:${width}:${height}/q:${quality}/plain/${encodeURIComponent(fullUrl)}@${format}`;
}

export async function uploadMedia(file: File, folder: string = "uploads"): Promise<{ data: MediaFile | null; error: Error | null }> {
  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;
    // Add trailing slash to folder if it doesn't have one and is not empty
    const prefix = folder ? (folder.endsWith('/') ? folder : `${folder}/`) : '';
    const filePath = `${prefix}${fileName}`;

    // Get presigned URL from our server function
    const { url, publicUrl, error: presignError } = await getPresignedUploadUrlFn({
      data: {
        fileName: filePath,
        contentType: file.type || "application/octet-stream"
      }
    });

    if (presignError || !url) throw new Error(presignError || "Could not generate upload URL");

    // Upload directly to MinIO
    const uploadResponse = await fetch(url, {
      method: 'PUT',
      body: file,
      headers: {
        'Content-Type': file.type || "application/octet-stream"
      }
    });

    if (!uploadResponse.ok) {
      throw new Error(`Upload failed with status ${uploadResponse.status}`);
    }

    // Best-effort sync to public.media_assets metadata table
    try {
      await supabase.from("media_assets").insert({
        filename: file.name,
        storage_path: filePath,
        mime_type: file.type || "application/octet-stream",
        size_bytes: file.size,
        folder: prefix || "/",
      });
    } catch {
      // Do not fail MinIO upload if media_assets RLS restricts writes
    }

    return {
      data: {
        id: filePath,
        name: file.name,
        url: publicUrl || "",
        size: file.size,
        type: file.type || "application/octet-stream",
        isFolder: false,
        created_at: new Date().toISOString()
      },
      error: null
    };
  } catch (err: any) {
    console.error("Error uploading media:", err);
    return { data: null, error: err };
  }
}

export async function listMedia(
  folder: string = "",
  cursor?: string,
  options?: ListMediaOptions
): Promise<{ data: MediaFile[]; nextCursor: string | null; meta: MediaListMeta | null; error: Error | null }> {
  try {
    const { data, nextCursor, meta, error } = await listMediaFilesFn({
      data: {
        prefix: folder,
        ...(cursor ? { cursor } : {}),
        ...(options?.flattenMonth !== undefined ? { flattenMonth: options.flattenMonth } : {}),
        ...(options?.hideWpThumbnails !== undefined ? { hideWpThumbnails: options.hideWpThumbnails } : {}),
        ...(options?.bypassCache !== undefined ? { bypassCache: options.bypassCache } : {}),
      }
    });
    if (error) throw new Error(error);
    
    return { data: data || [], nextCursor: nextCursor || null, meta: meta || null, error: null };
  } catch (err: any) {
    console.error("Error listing media:", err);
    return { data: [], nextCursor: null, meta: null, error: err };
  }
}

export async function deleteMedia(path: string): Promise<{ error: Error | null }> {
  try {
    const { error } = await deleteMediaFileFn({ data: path });
    if (error) throw new Error(error);

    try {
      await supabase.from("media_assets").delete().eq("storage_path", path);
    } catch {
      // Best-effort sync
    }
    
    return { error: null };
  } catch (err: any) {
    console.error("Error deleting media:", err);
    return { error: err };
  }
}

export async function deleteMediaMultiple(paths: string[]): Promise<{ error: Error | null }> {
  try {
    const { error } = await deleteMediaFilesFn({ data: paths });
    if (error) throw new Error(error);

    if (paths.length > 0) {
      try {
        await supabase.from("media_assets").delete().in("storage_path", paths);
      } catch {
        // Best-effort sync
      }
    }
    
    return { error: null };
  } catch (err: any) {
    console.error("Error deleting media files:", err);
    return { error: err };
  }
}

export async function createFolder(folderName: string, currentFolder: string): Promise<{ error: Error | null }> {
  try {
    const { error } = await createFolderFn({ 
      data: { folderName, currentFolder } 
    });
    if (error) throw new Error(error);
    
    return { error: null };
  } catch (err: any) {
    console.error("Error creating folder:", err);
    return { error: err };
  }
}
