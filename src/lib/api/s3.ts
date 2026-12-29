import { createServerFn } from "@tanstack/react-start";
import { S3Client, PutObjectCommand, DeleteObjectCommand, DeleteObjectsCommand, ListObjectsV2Command } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

// MinIO configuration — prefers environment variables (MINIO_ENDPOINT, MINIO_BUCKET, MINIO_REGION, MINIO_PUBLIC_URL, MINIO_ACCESS_KEY, MINIO_SECRET_KEY)
const MINIO_ENDPOINT = (process.env.MINIO_ENDPOINT || "https://s3.sumadijasajam.rs").replace(/\/$/, "");
const MINIO_REGION = process.env.MINIO_REGION || "eu-central-1";
const BUCKET_NAME = process.env.MINIO_BUCKET || "wp-media";
const MINIO_PUBLIC_URL = (process.env.MINIO_PUBLIC_URL || `${MINIO_ENDPOINT}/${BUCKET_NAME}`).replace(/\/$/, "");

const s3Client = new S3Client({
  region: MINIO_REGION,
  endpoint: MINIO_ENDPOINT,
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.MINIO_ACCESS_KEY || "minioadmin",
    secretAccessKey: process.env.MINIO_SECRET_KEY || "minioadmin",
  },
});

export const getPresignedUploadUrlFn = createServerFn({ method: "POST" })
  .validator((payload: { fileName: string; contentType: string }) => payload)
  .handler(async ({ data }) => {
    const { fileName, contentType } = data;
    
    const command = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: fileName,
      ContentType: contentType,
    });

    try {
      const url = await getSignedUrl(s3Client, command, { expiresIn: 3600 });
      const publicUrl = `${MINIO_PUBLIC_URL}/${fileName}`;
      return { url, publicUrl, error: null };
    } catch (err: any) {
      console.error("Error generating presigned URL:", err);
      return { url: null, publicUrl: null, error: err.message };
    }
  });

const MONTH_PREFIX_RE = /^\d{4}\/(0[1-9]|1[0-2])\/$/;
const ADVMO_FILE_RE = /^(\d{8})\/([^/]+)$/;
const WP_THUMB_RE = /^(.+)-(\d+x\d+)(\.(?:jpe?g|png|webp|gif))$/i;
const MAX_LIST_PAGES = 25;
const MONTH_CACHE_TTL_MS = 60_000;
const MONTH_CACHE_MAX_ENTRIES = 40;

interface CachedMonthResult {
  expiresAt: number;
  data: any[];
  meta: {
    flattened: boolean;
    hiddenVariantsCount: number;
    advmoFoldersCount: number;
    totalObjectsScanned: number;
    truncated: boolean;
  };
}

const monthListingCache = new Map<string, CachedMonthResult>();

function clearMonthCacheForPrefix(prefixOrKey: string) {
  const match = prefixOrKey.match(/^(\d{4}\/(?:0[1-9]|1[0-2])\/)/);
  if (!match) {
    monthListingCache.clear();
    return;
  }
  const monthPrefix = match[1];
  for (const cacheKey of Array.from(monthListingCache.keys())) {
    if (cacheKey.startsWith(monthPrefix)) {
      monthListingCache.delete(cacheKey);
    }
  }
}

export const listMediaFilesFn = createServerFn({ method: "POST" })
  .validator(
    (payload: {
      prefix: string;
      cursor?: string;
      flattenMonth?: boolean;
      hideWpThumbnails?: boolean;
      bypassCache?: boolean;
    }) => payload
  )
  .handler(async ({ data }) => {
    const {
      prefix = "",
      cursor,
      flattenMonth = true,
      hideWpThumbnails = true,
      bypassCache = false,
    } = data;

    // Virtual flattening for WordPress Advanced Media Offloader folders: YYYY/MM/DDHHMMSS/file
    // Leaves actual MinIO keys and public URLs completely untouched.
    if (flattenMonth && MONTH_PREFIX_RE.test(prefix) && !cursor) {
      const cacheKey = `${prefix}|hide=${hideWpThumbnails ? 1 : 0}`;
      if (!bypassCache) {
        const cached = monthListingCache.get(cacheKey);
        if (cached && cached.expiresAt > Date.now()) {
          return {
            data: cached.data,
            nextCursor: null,
            meta: cached.meta,
            error: null,
          };
        }
      }

      try {
        const directFiles: any[] = [];
        const customDirs = new Set<string>();
        const advmoGroups = new Map<string, Array<{ key: string; name: string; size: number; createdAt: string }>>();

        let continuationToken: string | undefined;
        let pages = 0;
        let totalObjectsScanned = 0;
        let truncated = false;

        do {
          const response = await s3Client.send(
            new ListObjectsV2Command({
              Bucket: BUCKET_NAME,
              Prefix: prefix,
              MaxKeys: 1000,
              ContinuationToken: continuationToken,
            })
          );
          pages++;

          if (response.Contents) {
            for (const obj of response.Contents) {
              if (!obj.Key || obj.Key.endsWith("/")) continue;
              totalObjectsScanned++;
              const rel = obj.Key.slice(prefix.length);
              if (!rel) continue;

              const advmoMatch = rel.match(ADVMO_FILE_RE);
              if (!rel.includes("/")) {
                directFiles.push({
                  id: obj.Key,
                  name: rel,
                  url: `${MINIO_PUBLIC_URL}/${obj.Key}`,
                  size: obj.Size || 0,
                  type: "application/octet-stream",
                  isFolder: false,
                  created_at: obj.LastModified ? obj.LastModified.toISOString() : new Date().toISOString(),
                });
              } else if (advmoMatch) {
                const folderCode = advmoMatch[1];
                const fileName = advmoMatch[2];
                const group = advmoGroups.get(folderCode) || [];
                group.push({
                  key: obj.Key,
                  name: fileName,
                  size: obj.Size || 0,
                  createdAt: obj.LastModified ? obj.LastModified.toISOString() : new Date().toISOString(),
                });
                advmoGroups.set(folderCode, group);
              } else {
                const topDir = rel.split("/")[0];
                if (topDir) customDirs.add(`${prefix}${topDir}/`);
              }
            }
          }

          if (response.IsTruncated && response.NextContinuationToken) {
            if (pages < MAX_LIST_PAGES) {
              continuationToken = response.NextContinuationToken;
            } else {
              truncated = true;
              continuationToken = undefined;
            }
          } else {
            continuationToken = undefined;
          }
        } while (continuationToken);

        const items: any[] = [];

        // Keep any real non-timestamp subfolders visible as navigable folders
        for (const dirPrefix of Array.from(customDirs).sort()) {
          items.push({
            id: dirPrefix,
            name: dirPrefix.split("/").filter(Boolean).pop() || dirPrefix,
            url: "",
            size: 0,
            type: "folder",
            isFolder: true,
            created_at: new Date().toISOString(),
          });
        }

        let hiddenVariantsCount = 0;
        const flattenedFiles: any[] = [...directFiles];

        for (const [, group] of advmoGroups.entries()) {
          const lowerNames = new Set(group.map((g) => g.name.toLowerCase()));
          const hiddenInGroup = new Map<string, number>();

          // First pass: count WP resize variants per original sibling
          const keepList: typeof group = [];
          for (const file of group) {
            const thumbMatch = hideWpThumbnails ? file.name.match(WP_THUMB_RE) : null;
            if (thumbMatch) {
              const baseLower = thumbMatch[1].toLowerCase();
              const extLower = thumbMatch[3].toLowerCase();
              const exactOriginal = `${baseLower}${extLower}`;
              const scaledOriginal = `${baseLower}-scaled${extLower}`;
              if (lowerNames.has(exactOriginal) || lowerNames.has(scaledOriginal)) {
                const owner = lowerNames.has(exactOriginal) ? exactOriginal : scaledOriginal;
                hiddenInGroup.set(owner, (hiddenInGroup.get(owner) || 0) + 1);
                hiddenVariantsCount++;
                continue;
              }
            }
            keepList.push(file);
          }

          for (const file of keepList) {
            const variants = hiddenInGroup.get(file.name.toLowerCase()) || 0;
            flattenedFiles.push({
              id: file.key,
              name: file.name,
              url: `${MINIO_PUBLIC_URL}/${file.key}`,
              size: file.size,
              type: "application/octet-stream",
              isFolder: false,
              created_at: file.createdAt,
              ...(variants > 0 ? { variantCount: variants } : {}),
            });
          }
        }

        flattenedFiles.sort(
          (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
        items.push(...flattenedFiles);

        const meta = {
          flattened: advmoGroups.size > 0,
          hiddenVariantsCount,
          advmoFoldersCount: advmoGroups.size,
          totalObjectsScanned,
          truncated,
        };

        if (monthListingCache.size >= MONTH_CACHE_MAX_ENTRIES) {
          const oldestKey = monthListingCache.keys().next().value;
          if (oldestKey) monthListingCache.delete(oldestKey);
        }
        monthListingCache.set(cacheKey, {
          expiresAt: Date.now() + MONTH_CACHE_TTL_MS,
          data: items,
          meta,
        });

        return {
          data: items,
          nextCursor: null,
          meta,
          error: null,
        };
      } catch (err: any) {
        console.error("Error flattening month media listing:", err);
        return { data: [], nextCursor: null, meta: null, error: err.message };
      }
    }

    const command = new ListObjectsV2Command({
      Bucket: BUCKET_NAME,
      Prefix: prefix,
      Delimiter: "/",
      ContinuationToken: cursor || undefined,
    });

    try {
      const response = await s3Client.send(command);
      
      const items: any[] = [];

      // 1. Add Folders (CommonPrefixes)
      if (response.CommonPrefixes) {
        response.CommonPrefixes.forEach(prefixObj => {
          if (prefixObj.Prefix) {
            items.push({
              id: prefixObj.Prefix,
              name: prefixObj.Prefix.split('/').filter(Boolean).pop() || prefixObj.Prefix,
              url: "",
              size: 0,
              type: "folder",
              isFolder: true,
              created_at: new Date().toISOString() // Folders don't have a real date in S3 List
            });
          }
        });
      }

      // 2. Add Files (Contents)
      if (response.Contents) {
        const files = response.Contents
          .filter(item => item.Key && !item.Key.endsWith('/')) 
          .map(item => {
            return {
              id: item.Key!,
              name: item.Key!.split('/').pop() || item.Key!,
              url: `${MINIO_PUBLIC_URL}/${item.Key}`,
              size: item.Size || 0,
              type: "application/octet-stream",
              isFolder: false,
              created_at: item.LastModified ? item.LastModified.toISOString() : new Date().toISOString()
            };
          })
          .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
          
        items.push(...files);
      }

      return { 
        data: items, 
        nextCursor: response.NextContinuationToken || null,
        meta: null,
        error: null 
      };
    } catch (err: any) {
      console.error("Error listing files:", err);
      return { data: [], nextCursor: null, meta: null, error: err.message };
    }
  });

export const deleteMediaFileFn = createServerFn({ method: "POST" })
  .validator((key: string) => key)
  .handler(async ({ data: key }) => {
    const command = new DeleteObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
    });

    try {
      await s3Client.send(command);
      clearMonthCacheForPrefix(key);
      return { error: null };
    } catch (err: any) {
      console.error("Error deleting file:", err);
      return { error: err.message };
    }
  });

export const createFolderFn = createServerFn({ method: "POST" })
  .validator((payload: { folderName: string; currentFolder: string }) => payload)
  .handler(async ({ data }) => {
    let { folderName, currentFolder } = data;
    
    // Sanitize folder name
    folderName = folderName.replace(/[^a-zA-Z0-9-_\s]/g, "").trim();
    if (!folderName) return { error: "Ime foldera nije validno." };

    // Construct full path
    const prefix = currentFolder ? (currentFolder.endsWith('/') ? currentFolder : `${currentFolder}/`) : '';
    const fullPath = `${prefix}${folderName}/`;

    // Create empty object with trailing slash
    const command = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: fullPath,
      Body: "",
    });

    try {
      await s3Client.send(command);
      clearMonthCacheForPrefix(fullPath);
      return { error: null };
    } catch (err: any) {
      console.error("Error creating folder:", err);
      return { error: err.message };
    }
  });

export const deleteMediaFilesFn = createServerFn({ method: "POST" })
  .validator((keys: string[]) => keys)
  .handler(async ({ data: keys }) => {
    if (!keys || keys.length === 0) return { error: null };

    const command = new DeleteObjectsCommand({
      Bucket: BUCKET_NAME,
      Delete: {
        Objects: keys.map(key => ({ Key: key })),
        Quiet: true,
      }
    });

    try {
      await s3Client.send(command);
      keys.forEach((k) => clearMonthCacheForPrefix(k));
      return { error: null };
    } catch (err: any) {
      console.error("Error deleting multiple files:", err);
      return { error: err.message };
    }
  });
