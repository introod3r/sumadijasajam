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

export const listMediaFilesFn = createServerFn({ method: "POST" })
  .validator((payload: { prefix: string; cursor?: string }) => payload)
  .handler(async ({ data }) => {
    const { prefix, cursor } = data;
    
    const command = new ListObjectsV2Command({
      Bucket: BUCKET_NAME,
      Prefix: prefix || "",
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
        error: null 
      };
    } catch (err: any) {
      console.error("Error listing files:", err);
      return { data: [], nextCursor: null, error: err.message };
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
      return { error: null };
    } catch (err: any) {
      console.error("Error deleting multiple files:", err);
      return { error: err.message };
    }
  });
