import { getEvents } from "@/lib/api/events";
import { getNews } from "@/lib/api/news";

const SITE_URL = "https://sumadijasajam.rs";

export async function generateSitemapXml(): Promise<string> {
  const [events, news] = await Promise.all([
    getEvents("sr-Latn").catch(() => []),
    getNews("sr-Latn").catch(() => []),
  ]);

  const staticRoutes = [
    { url: "", changefreq: "daily", priority: "1.0" },
    { url: "/dogadjaji", changefreq: "daily", priority: "0.9" },
    { url: "/dogadjaji/kalendar", changefreq: "weekly", priority: "0.9" },
    { url: "/vesti", changefreq: "daily", priority: "0.8" },
    { url: "/izlagaci", changefreq: "weekly", priority: "0.8" },
    { url: "/izlagaci/prijava", changefreq: "weekly", priority: "0.9" },
    { url: "/posetioci/akreditacija", changefreq: "weekly", priority: "0.7" },
    { url: "/prostor", changefreq: "monthly", priority: "0.7" },
    { url: "/prostor/zakup", changefreq: "monthly", priority: "0.7" },
    { url: "/o-nama", changefreq: "monthly", priority: "0.6" },
    { url: "/galerija", changefreq: "weekly", priority: "0.6" },
    { url: "/partneri", changefreq: "monthly", priority: "0.5" },
    { url: "/kontakt", changefreq: "monthly", priority: "0.7" },
  ];

  const now = new Date().toISOString().split("T")[0];

  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

  // Static routes
  for (const route of staticRoutes) {
    xml += `  <url>\n`;
    xml += `    <loc>${SITE_URL}${route.url}</loc>\n`;
    xml += `    <lastmod>${now}</lastmod>\n`;
    xml += `    <changefreq>${route.changefreq}</changefreq>\n`;
    xml += `    <priority>${route.priority}</priority>\n`;
    xml += `  </url>\n`;
  }

  // Dynamic Events
  for (const ev of events) {
    xml += `  <url>\n`;
    xml += `    <loc>${SITE_URL}/dogadjaji/${ev.slug}</loc>\n`;
    xml += `    <lastmod>${now}</lastmod>\n`;
    xml += `    <changefreq>weekly</changefreq>\n`;
    xml += `    <priority>0.8</priority>\n`;
    xml += `  </url>\n`;
  }

  // Dynamic News
  for (const article of news) {
    xml += `  <url>\n`;
    xml += `    <loc>${SITE_URL}/vesti/${article.slug}</loc>\n`;
    xml += `    <lastmod>${article.publishedAt ? article.publishedAt.split("T")[0] : now}</lastmod>\n`;
    xml += `    <changefreq>monthly</changefreq>\n`;
    xml += `    <priority>0.7</priority>\n`;
    xml += `  </url>\n`;
  }

  xml += `</urlset>`;
  return xml;
}
