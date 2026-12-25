import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";

const WP_POSTS_API = "https://sumadijasajam.rs/wp-json/wp/v2/posts";
const WP_VESTI_CATEGORY_ID = 108;
const S3_PREFIX = `${(process.env.MINIO_PUBLIC_URL || "https://s3.sumadijasajam.rs/wp-media").replace(/\/$/, "")}/`;

function decodeHtmlEntities(input: string): string {
  if (!input) return "";
  const named: Record<string, string> = {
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

function stripTags(html: string): string {
  return decodeHtmlEntities(html.replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function inferNewsCategory(title: string, slug: string): string {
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

function toStoragePathOrUrl(rawUrl: string | null): string | null {
  if (!rawUrl) return null;
  return rawUrl.includes(S3_PREFIX) ? rawUrl.split(S3_PREFIX)[1] : rawUrl;
}

function extractSimpleBlocks(rawHtml: string, title: string) {
  const cleanHtml = rawHtml
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "");

  const blocks: any[] = [];
  const paragraphMatches = [...cleanHtml.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)];
  for (const match of paragraphMatches) {
    const text = stripTags(match[1]);
    if (text.length > 0) {
      blocks.push({
        id: `block-${blocks.length + 1}-${Date.now()}`,
        type: "richText",
        content: `<p>${text}</p>`,
      });
    }
  }

  if (blocks.length === 0) {
    const fallbackText = stripTags(cleanHtml);
    if (fallbackText) {
      blocks.push({
        id: `block-1-${Date.now()}`,
        type: "richText",
        content: `<p>${fallbackText}</p>`,
      });
    }
  }

  const firstText = blocks[0] ? stripTags(blocks[0].content) : stripTags(title);
  const excerpt = firstText.length > 320 ? `${firstText.slice(0, 317)}...` : firstText;
  return { blocks, excerpt };
}

export const syncLatestNewsFn = createServerFn({ method: "POST" })
  .validator((payload: { accessToken?: string } | undefined) => payload || {})
  .handler(async ({ data }) => {
    const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
    const supabaseKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.VITE_SUPABASE_ANON_KEY ||
      process.env.SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      return { inserted: 0, totalWp: 0, totalDb: 0, missing: 0, error: "Nedostaju Supabase kredencijali na serveru." };
    }

    const useUserJwt = !process.env.SUPABASE_SERVICE_ROLE_KEY && data?.accessToken;
    const supabase = createClient(
      supabaseUrl,
      supabaseKey,
      useUserJwt
        ? { global: { headers: { Authorization: `Bearer ${data.accessToken}` } } }
        : undefined
    );

  try {
    const [{ data: existingRows, error: dbErr }, wpRes] = await Promise.all([
      supabase.from("news").select("slug"),
      fetch(`${WP_POSTS_API}?categories=${WP_VESTI_CATEGORY_ID}&per_page=100&page=1&_embed`),
    ]);

    if (dbErr) {
      return { inserted: 0, totalWp: 0, totalDb: 0, missing: 0, error: dbErr.message };
    }
    if (!wpRes.ok) {
      return { inserted: 0, totalWp: 0, totalDb: 0, missing: 0, error: `WP API greška (${wpRes.status})` };
    }

    const wpPosts = (await wpRes.json()) as any[];
    const existingSlugs = new Set((existingRows || []).map((r: any) => r.slug));
    const missingPosts = (Array.isArray(wpPosts) ? wpPosts : [])
      .filter((p) => p?.slug && !existingSlugs.has(p.slug))
      .sort(
        (a, b) =>
          new Date(a.date_gmt || a.date).getTime() - new Date(b.date_gmt || b.date).getTime()
      );

    let inserted = 0;
    for (const post of missingPosts) {
      const title = stripTags(post.title?.rendered || "Bez naslova");
      const slug = String(post.slug);
      const rawDate = post.date_gmt ? `${post.date_gmt}Z` : post.date;
      const publishDate = new Date(rawDate).toISOString();
      const featuredUrl = post._embedded?.["wp:featuredmedia"]?.[0]?.source_url || null;
      const imageId = toStoragePathOrUrl(featuredUrl);
      const category = inferNewsCategory(title, slug);
      const { blocks, excerpt } = extractSimpleBlocks(post.content?.rendered || "", title);

      const { data: newsRow, error: insertErr } = await supabase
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

      if (insertErr || !newsRow) continue;

      const { error: transErr } = await supabase.from("news_translations").insert({
        news_id: newsRow.id,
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

      if (transErr) {
        await supabase.from("news").delete().eq("id", newsRow.id);
        continue;
      }
      inserted++;
    }

    return {
      inserted,
      totalWp: Array.isArray(wpPosts) ? wpPosts.length : 0,
      totalDb: existingSlugs.size + inserted,
      missing: missingPosts.length,
      error: null,
    };
  } catch (err: any) {
    return {
      inserted: 0,
      totalWp: 0,
      totalDb: 0,
      missing: 0,
      error: err?.message || "Nepoznata greška pri sinhronizaciji vesti.",
    };
  }
});
