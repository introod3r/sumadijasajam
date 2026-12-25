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

// To avoid spamming the server
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchPage(url: string) {
  console.log(`Fetching ${url}...`);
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
    if (titleLink) {
      links.push(titleLink);
    }
  });

  return links;
}

async function scrapeSinglePost(url: string) {
  const html = await fetchPage(url);
  const $ = cheerio.load(html);

  const title = $(".entry-title").first().text().trim() || $("h1.fusion-title-heading").first().text().trim() || $("h1").first().text().trim();
  
  // Try to get published date
  let publishedStr = $("meta[property='article:published_time']").attr("content") || $(".updated").text().trim() || $(".fusion-meta-info time").first().text().trim();
  let publishedAt = new Date().toISOString();
  if (publishedStr && !isNaN(new Date(publishedStr).getTime())) {
    publishedAt = new Date(publishedStr).toISOString();
  }

  // Get image
  let image = $(".fusion-image-wrapper img").attr("src");
  if (!image) {
    image = $("meta[property='og:image']").attr("content");
  }

  // Process image URL to match our MinIO if possible
  // If it comes from https://s3.sumadijasajam.rs/wp-media/... we keep the path.
  let imagePath = null;
  if (image) {
     if (image.includes("s3.sumadijasajam.rs/wp-media/")) {
       imagePath = image.split("s3.sumadijasajam.rs/wp-media/")[1];
     } else if (image.includes("sumadijasajam.rs/wp-content/uploads/")) {
       // fallback, many images were migrated to s3
       imagePath = image.split("sumadijasajam.rs/wp-content/uploads/")[1];
     }
  }

  // Get body paragraphs
  const paragraphs: string[] = [];
  // Typically content is in .post-content
  $(".post-content p, .fusion-text p").each((_, el) => {
    const p = $(el).text().trim();
    if (p) paragraphs.push(p);
  });
  
  // Fallback if structure is different
  if (paragraphs.length === 0) {
    const text = $(".post-content").text().trim() || $(".fusion-text").text().trim();
    if (text) {
       paragraphs.push(...text.split("\n").filter(Boolean));
    }
  }

  const excerpt = paragraphs.length > 0 ? paragraphs[0] : "";
  
  const slugMatch = url.match(/\/([^\/]+)\/?$/);
  const slug = slugMatch ? slugMatch[1] : `news-${Date.now()}`;

  return {
    title,
    slug,
    image_id: imagePath,
    paragraphs,
    excerpt,
    publish_date: publishedAt
  };
}

async function main() {
  console.log("Starting news migration...");
  
  try {
    let page = 1;
    let hasMorePages = true;

    while (hasMorePages) {
      const pageUrl = page === 1 ? NEWS_URL : `${NEWS_URL}page/${page}/`;
      let archiveHtml;
      try {
        archiveHtml = await fetchPage(pageUrl);
      } catch (err) {
        console.log(`Page ${page} not found or error. Stopping pagination.`);
        hasMorePages = false;
        break;
      }

      const postUrls = parseArchivePage(archiveHtml);
      if (postUrls.length === 0) {
        hasMorePages = false;
        break;
      }
      
      console.log(`Found ${postUrls.length} posts on page ${page}.`);
      
      for (const url of postUrls) {
        await delay(500); // 0.5s delay
        const data = await scrapeSinglePost(url);
        console.log(`Scraped: ${data.title}`);
        
        let mediaId = null;
        if (data.image_id) {
          // Check if media_assets exists
          const { data: media } = await supabase.from('media_assets').select('id').eq('storage_path', data.image_id).single();
          if (media) {
            mediaId = media.id;
          } else {
            // Insert it
            const filename = data.image_id.split('/').pop() || data.image_id;
            const { data: insertedMedia, error: mediaError } = await supabase.from('media_assets').insert({
              filename: filename,
              storage_path: data.image_id,
              mime_type: 'image/jpeg', // default assumption for old images
              size_bytes: 0,
              folder: data.image_id.includes('/') ? data.image_id.substring(0, data.image_id.lastIndexOf('/')) : null
            }).select('id').single();
            if (insertedMedia) {
              mediaId = insertedMedia.id;
            } else if (mediaError) {
              console.error(`Error inserting media for ${data.image_id}:`, mediaError.message);
            }
          }
        }

        const { data: existing } = await supabase.from('news').select('id').eq('slug', data.slug).single();
        
        let newsId;
        if (existing) {
          console.log(`- Already exists, updating date to ${data.publish_date}.`);
          await supabase.from('news').update({ publish_date: data.publish_date }).eq('id', existing.id);
          newsId = existing.id;
        } else {
          const { data: inserted, error: insertError } = await supabase.from('news').insert({
            slug: data.slug,
            category: 'najave',
            image_id: mediaId,
            publish_date: data.publish_date
          }).select('id').single();
          
          if (insertError) {
            console.error("Error inserting news:", insertError.message);
            continue;
          }
          newsId = inserted.id;
          
          const { error: transError } = await supabase.from('news_translations').insert({
            news_id: newsId,
            language_code: 'sr-Latn',
            title: data.title,
            excerpt: data.excerpt,
            content_blocks: data.paragraphs,
            status: 'PUBLISHED'
          });
          
          if (transError) {
             console.error("Error inserting translation:", transError.message);
          } else {
             console.log(`- Inserted successfully.`);
          }
        }
      }
      page++;
    }
    
    console.log("Migration complete!");
  } catch (err) {
    console.error("Migration failed:", err);
  }
}

main();
