import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.VITE_SUPABASE_SERVICE_ROLE_KEY ||
  process.env.VITE_SUPABASE_ANON_KEY ||
  process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing Supabase credentials. Run with: node --env-file=.env scripts/sync-news.mjs");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const WP_POSTS_API = "https://sumadijasajam.rs/wp-json/wp/v2/posts";
const WP_VESTI_CATEGORY_ID = 108;
const S3_PREFIX = "https://s3.sumadijasajam.rs/wp-media/";
const DRY_RUN = process.argv.includes("--dry-run");

function decodeHtmlEntities(input) {
  if (!input) return "";
  const named = {
    "&nbsp;": " ",
    "&amp;": "&",
    "&lt;": "<",
    "&gt;": ">",
    "&quot;": '"',
    "&#039;": "'",
    "&apos;": "'",
    "&ndash;": "–",
    "&mdash;": "—",
    "&laquo;": "«",
    "&raquo;": "»",
    "&bdquo;": "„",
    "&ldquo;": "“",
    "&rdquo;": "”",
    "&lsquo;": "‘",
    "&rsquo;": "’",
    "&hellip;": "…",
  };

  let out = input;
  for (const [entity, char] of Object.entries(named)) {
    out = out.split(entity).join(char);
  }
  out = out.replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)));
  out = out.replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)));
  return out;
}

function stripTags(html) {
  return decodeHtmlEntities(html.replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function toStoragePathOrUrl(rawUrl) {
  if (!rawUrl) return null;
  if (rawUrl.includes(S3_PREFIX)) {
    return rawUrl.split(S3_PREFIX)[1];
  }
  return rawUrl;
}

function inferNewsCategory(title, slug) {
  const haystack = `${title} ${slug}`.toLowerCase();
  if (
    haystack.includes("press konferencija") ||
    haystack.includes("konferencija za novinare") ||
    haystack.includes("konferencija za medije")
  ) {
    return "mediji";
  }
  if (
    haystack.includes("otvoren") ||
    haystack.includes("dodeljena priznanja") ||
    haystack.includes("završen") ||
    haystack.includes("zavrsen")
  ) {
    return "sa-sajmova";
  }
  return "najave";
}

function extractContentBlocks(rawHtml, title) {
  const blocks = [];

  // Strip embedded style/script tags before parsing text
  const cleanHtml = rawHtml
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "");

  // Special handling for Avada/custom event schedule grids (e.g. Fair Calendar)
  const scheduleCards = [...cleanHtml.matchAll(/<div class="event-card([^"]*)">([\s\S]*?)<\/div>\s*<\/div>/gi)];
  const scheduleItems = [];
  if (scheduleCards.length > 0) {
    const cardBlocks = cleanHtml.split(/<div class="event-card[^"]*">/i).slice(1);
    for (const chunk of cardBlocks) {
      const dateMatch = chunk.match(/<div class="event-date">([\s\S]*?)<\/div>/i);
      const titleMatch = chunk.match(/<div class="event-title">([\s\S]*?)<\/div>/i);
      if (dateMatch && titleMatch) {
        const dateText = stripTags(dateMatch[1]);
        const evTitle = stripTags(titleMatch[1]);
        if (dateText && evTitle) {
          scheduleItems.push({ dateText, evTitle });
        }
      }
    }
  }

  // Extract full-resolution gallery/article images from content first
  const rawImgs = [
    ...cleanHtml.matchAll(/(?:src|data-orig-src|href)="([^"]+\.(?:jpg|jpeg|png|webp))"/gi),
  ].map((m) => m[1]);

  const galleryUrls = [];
  const seenImgBase = new Set();
  for (const url of rawImgs) {
    // Skip WordPress resized thumbnails like -320x202.jpg or -150x150.jpg
    if (/-\d+x\d+\.(?:jpg|jpeg|png|webp)$/i.test(url)) continue;
    if (url.includes("Sajam001")) continue;
    const key = url.split("?")[0];
    if (seenImgBase.has(key)) continue;
    seenImgBase.add(key);
    galleryUrls.push(url);
  }

  // Strip inline formatting tags (keeping text continuous across <strong>/<a>/<span>)
  // before splitting on true block-level HTML boundaries. This avoids wpautop <p><div...>
  // nesting bugs and Avada headings containing paragraphs.
  const blockSource = cleanHtml
    .replace(/<div class="event-schedule">[\s\S]*$/i, "")
    .replace(/<\/?(?:a|strong|b|em|i|u|span|small|mark|sup|sub|font)\b[^>]*>/gi, "")
    .replace(/<img\b[^>]*>/gi, "");

  const chunks = blockSource.split(
    /<\/?(?:div|p|h[1-6]|li|ul|ol|blockquote|section|article|header|footer|figure|figcaption|br)\b[^>]*>/gi
  );

  const seenTexts = new Set();
  const normalizedPostTitle = title.toLowerCase().trim();

  for (const chunk of chunks) {
    const text = decodeHtmlEntities(chunk.replace(/<[^>]+>/g, " "))
      .replace(/\s+/g, " ")
      .trim();
    if (!text || text.length < 2) continue;
    if (text.toLowerCase() === normalizedPostTitle) continue;
    if (/^galerija(\s+fotografija)?$/i.test(text)) continue;
    if (seenTexts.has(text)) continue;
    seenTexts.add(text);

    blocks.push({ type: "richText", content: text });
  }

  if (scheduleItems.length > 0) {
    const rowsHtml = scheduleItems
      .map(
        (item) =>
          `<tr><td style="padding:8px 12px;font-weight:600;white-space:nowrap;">${item.dateText}</td><td style="padding:8px 12px;">${item.evTitle}</td></tr>`
      )
      .join("");
    blocks.push({
      type: "richText",
      content: `<table><thead><tr><th style="text-align:left;padding:8px 12px;">Termin</th><th style="text-align:left;padding:8px 12px;">Manifestacija</th></tr></thead><tbody>${rowsHtml}</tbody></table>`,
    });
  }

  if (galleryUrls.length === 1) {
    blocks.push({
      type: "image",
      image_url: toStoragePathOrUrl(galleryUrls[0]),
      alt_text: title,
    });
  } else if (galleryUrls.length > 1) {
    blocks.push({
      type: "gallery",
      title: "Galerija fotografija",
      layout: "grid",
      columns: 3,
      show_title: true,
      show_captions: false,
      images: galleryUrls.map((url, idx) => ({
        url: toStoragePathOrUrl(url),
        alt: `${title} — fotografija ${idx + 1}`,
      })),
    });
  }

  const plainParagraphs = blocks
    .filter((b) => b.type === "richText" && !b.content.startsWith("<table>") && !b.content.startsWith("<h3>"))
    .map((b) => stripTags(b.content));
  const excerptSource = plainParagraphs[0] || stripTags(title);
  const excerpt = excerptSource.length > 320 ? `${excerptSource.slice(0, 317)}...` : excerptSource;

  return { blocks, excerpt, galleryCount: galleryUrls.length };
}

async function fetchAllWpVesti() {
  const all = [];
  for (let page = 1; page <= 10; page++) {
    const url = `${WP_POSTS_API}?categories=${WP_VESTI_CATEGORY_ID}&per_page=100&page=${page}&_embed`;
    const res = await fetch(url);
    if (!res.ok) {
      if (res.status === 400) break; // Out of range page
      throw new Error(`WP API error (${res.status}): ${res.statusText}`);
    }
    const items = await res.json();
    if (!Array.isArray(items) || items.length === 0) break;
    all.push(...items);
    const totalPages = Number(res.headers.get("x-wp-totalpages") || "1");
    if (page >= totalPages) break;
  }
  return all;
}

async function main() {
  console.log(`Starting incremental news sync (${DRY_RUN ? "DRY RUN" : "LIVE"})...`);

  const [{ data: existingRows, error: dbErr }, wpPosts] = await Promise.all([
    supabase.from("news").select("slug"),
    fetchAllWpVesti(),
  ]);

  if (dbErr) {
    throw new Error(`Supabase fetch failed: ${dbErr.message}`);
  }

  const existingSlugs = new Set((existingRows || []).map((r) => r.slug));
  const missingPosts = wpPosts
    .filter((p) => !existingSlugs.has(p.slug))
    .sort((a, b) => new Date(a.date_gmt || a.date).getTime() - new Date(b.date_gmt || b.date).getTime());

  console.log(`DB articles: ${existingSlugs.size} | WP 'vesti' articles: ${wpPosts.length} | Missing: ${missingPosts.length}`);

  if (missingPosts.length === 0) {
    console.log("Everything is already up to date.");
    return;
  }

  let insertedCount = 0;

  for (const post of missingPosts) {
    const title = stripTags(post.title?.rendered || "Bez naslova");
    const slug = post.slug;
    const rawDate = post.date_gmt ? `${post.date_gmt}Z` : post.date;
    const publishDate = new Date(rawDate).toISOString();
    const featuredUrl = post._embedded?.["wp:featuredmedia"]?.[0]?.source_url || null;
    const imageId = toStoragePathOrUrl(featuredUrl);
    const category = inferNewsCategory(title, slug);

    const { blocks, excerpt, galleryCount } = extractContentBlocks(post.content?.rendered || "", title);

    console.log(
      `+ [${publishDate.slice(0, 10)}] (${category}) ${slug} -> "${title}" | blocks=${blocks.length}, galleryImgs=${galleryCount}, image=${imageId}`
    );

    if (DRY_RUN) continue;

    const { data: insertedNews, error: insertNewsErr } = await supabase
      .from("news")
      .insert({
        slug,
        category,
        featured: false,
        image_id: imageId,
        publish_date: publishDate,
      })
      .select("id")
      .single();

    if (insertNewsErr || !insertedNews) {
      console.error(`  ERROR inserting news "${slug}":`, insertNewsErr?.message);
      continue;
    }

    const { error: insertTransErr } = await supabase
      .from("news_translations")
      .insert({
        news_id: insertedNews.id,
        language_code: "sr-Latn",
        status: "PUBLISHED",
        title,
        excerpt,
        content_blocks: blocks,
        published_at: publishDate,
        seo_metadata: {
          metaTitle: `${title} — Šumadija sajam`,
          metaDescription: excerpt,
        },
      });

    if (insertTransErr) {
      console.error(`  ERROR inserting translation for "${slug}":`, insertTransErr.message);
      // Roll back orphan news row on translation failure
      await supabase.from("news").delete().eq("id", insertedNews.id);
      continue;
    }

    insertedCount++;
  }

  console.log(`Sync complete! Inserted ${insertedCount} new articles.`);
}

main().catch((err) => {
  console.error("Sync failed:", err);
  process.exit(1);
});
