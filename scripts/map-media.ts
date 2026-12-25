import { createClient } from "@supabase/supabase-js";
import { S3Client, ListObjectsV2Command } from "@aws-sdk/client-s3";

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing Supabase credentials in .env");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const s3Client = new S3Client({
  region: "eu-central-1", 
  endpoint: "https://s3.sumadijasajam.rs",
  forcePathStyle: true, 
  credentials: {
    accessKeyId: "minioadmin",
    secretAccessKey: "minioadmin"
  }
});

const BUCKET_NAME = "wp-media";

async function listAllS3Objects(prefix: string = ""): Promise<any[]> {
  let isTruncated = true;
  let continuationToken: string | undefined = undefined;
  const items: any[] = [];

  while (isTruncated) {
    const command = new ListObjectsV2Command({
      Bucket: BUCKET_NAME,
      Prefix: prefix,
      ContinuationToken: continuationToken,
    });

    const response = await s3Client.send(command);
    
    if (response.Contents) {
      items.push(...response.Contents.filter(c => c.Key && !c.Key.endsWith('/')));
    }

    isTruncated = response.IsTruncated || false;
    continuationToken = response.NextContinuationToken;
  }

  return items;
}

async function main() {
  console.log("Fetching all objects from S3/MinIO...");
  const allObjects = await listAllS3Objects("");
  console.log(`Found ${allObjects.length} files in MinIO.`);

  console.log("Fetching existing media_assets from Supabase...");
  const { data: mediaAssets } = await supabase.from('media_assets').select('id, storage_path');
  const existingMediaMap = new Map((mediaAssets || []).map(m => [m.storage_path, m.id]));

  console.log("Syncing missing media_assets...");
  let newAssets = 0;
  for (const obj of allObjects) {
    if (!obj.Key) continue;
    if (!existingMediaMap.has(obj.Key)) {
      const filename = obj.Key.split('/').pop() || obj.Key;
      const folder = obj.Key.includes('/') ? obj.Key.substring(0, obj.Key.lastIndexOf('/')) : null;
      
      const { data: inserted, error } = await supabase.from('media_assets').insert({
        filename,
        storage_path: obj.Key,
        mime_type: 'image/jpeg',
        size_bytes: obj.Size || 0,
        folder
      }).select('id').single();

      if (inserted) {
        existingMediaMap.set(obj.Key, inserted.id);
        newAssets++;
      }
    }
  }
  console.log(`Inserted ${newAssets} new media_assets.`);

  console.log("Fetching news items...");
  const { data: newsItems } = await supabase.from('news').select('id, slug, image_id');
  if (!newsItems) return;

  // Since migrate-news.ts tried to store the storage_path in `image_id` column (but maybe it failed, or maybe image_id is UUID).
  // Actually, wait, `image_id` in `news` is UUID referencing `media_assets(id)`. 
  // Let's see what the migration script did. It fetched `imagePath`, checked if it exists, if not, inserted it.
  // Wait, if RLS prevented insertion during scrape, the image_id might be null.
  // We can't know which image belongs to which news if it's null unless we parse it again, OR maybe it's in a temp column?
  // Let's just check how many news items have image_id null.
  const missingImages = newsItems.filter(n => n.image_id === null).length;
  console.log(`News with missing images: ${missingImages} out of ${newsItems.length}`);
}

main();
