import * as cheerio from "cheerio";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing Supabase credentials in .env");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const BASE_URL = "https://sumadijasajam.rs";
const NEWS_URL = `${BASE_URL}/novosti/`;

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchPage(url: string) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch ${url}: ${res.statusText}`);
  }
  return res.text();
}

function parseArchivePage(html: string) {
  const $ = cheerio.load(html);
  const links: string[] = [];
  $(".post").each((_, el) => {
    const titleLink = $(el).find(".entry-title a").attr("href") || $(el).find("h2 a").attr("href");
    if (titleLink) links.push(titleLink);
  });
  return links;
}

async function scrapeImageOnly(url: string) {
  const html = await fetchPage(url);
  const $ = cheerio.load(html);
  let image = $("meta[property='og:image']").attr("content");
  if (!image || image.includes("Sajam001")) { // Avoid generic fallback if possible
    image = $(".post-content img").first().attr("src") || $(".fusion-image-wrapper img").first().attr("src") || image;
  }
  let imagePath = null;
  if (image) {
     if (image.includes("s3.sumadijasajam.rs/wp-media/")) {
       imagePath = image.split("s3.sumadijasajam.rs/wp-media/")[1];
     } else if (image.includes("sumadijasajam.rs/wp-content/uploads/")) {
       imagePath = image.split("sumadijasajam.rs/wp-content/uploads/")[1];
     }
  }
  const slugMatch = url.match(/\/([^\/]+)\/?$/);
  const slug = slugMatch ? slugMatch[1] : null;
  return { slug, imagePath };
}

async function main() {
  console.log("Starting news image linking...");
  
  // First, get all media assets into a map for fast lookup
  const { data: mediaAssets } = await supabase.from('media_assets').select('id, storage_path');
  const mediaMap = new Map((mediaAssets || []).map(m => [m.storage_path, m.id]));
  console.log(`Loaded ${mediaMap.size} media assets.`);

  try {
    let page = 1;
    let hasMorePages = true;
    let updatedCount = 0;

    while (hasMorePages) {
      const pageUrl = page === 1 ? NEWS_URL : `${NEWS_URL}page/${page}/`;
      let archiveHtml;
      try {
        archiveHtml = await fetchPage(pageUrl);
      } catch (err) {
        hasMorePages = false;
        break;
      }

      const postUrls = parseArchivePage(archiveHtml);
      if (postUrls.length === 0) break;
      
      console.log(`Processing page ${page}...`);
      
      for (const url of postUrls) {
        await delay(300);
        const { slug, imagePath } = await scrapeImageOnly(url);
        
        if (slug && imagePath) {
          let mediaId = mediaMap.get(imagePath);
          
          if (!mediaId) {
            // Insert it on the fly
            const filename = imagePath.split('/').pop() || imagePath;
            const folder = imagePath.includes('/') ? imagePath.substring(0, imagePath.lastIndexOf('/')) : null;
            
            const { data: inserted, error: insertErr } = await supabase.from('media_assets').insert({
              filename,
              storage_path: imagePath,
              mime_type: 'image/jpeg',
              size_bytes: 0,
              folder
            }).select('id').single();
            
            if (inserted) {
              mediaId = inserted.id;
              mediaMap.set(imagePath, mediaId);
            } else {
              console.error(`Failed to insert media_asset for ${imagePath}: ${insertErr?.message}`);
            }
          }

          if (mediaId) {
            const { data: newsItem } = await supabase.from('news').select('id, image_id').eq('slug', slug).single();
            if (newsItem && newsItem.image_id !== mediaId) {
              await supabase.from('news').update({ image_id: mediaId }).eq('id', newsItem.id);
              updatedCount++;
              console.log(`Linked image for: ${slug}`);
            }
          }
        }
      }
      page++;
    }
    console.log(`Linking complete! Updated ${updatedCount} news articles.`);
  } catch (err) {
    console.error("Linking failed:", err);
  }
}

main();
