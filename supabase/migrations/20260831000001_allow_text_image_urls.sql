-- Migration: Change image_id to TEXT in events and news to allow MinIO S3 URLs
ALTER TABLE events DROP CONSTRAINT IF EXISTS events_image_id_fkey;
ALTER TABLE events ALTER COLUMN image_id TYPE TEXT USING image_id::text;

ALTER TABLE news DROP CONSTRAINT IF EXISTS news_image_id_fkey;
ALTER TABLE news ALTER COLUMN image_id TYPE TEXT USING image_id::text;
