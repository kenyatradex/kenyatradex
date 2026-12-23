import { queryCollection } from "@nuxt/content/server";
import type { H3Event } from "h3";
import { joinURL } from "ufo";

const defaultLastmod = "2026-04-20";

type SitemapMeta = {
  include?: boolean;
  lastmod?: string;
  changefreq?: string;
  priority?: string | number;
  image?: string;
  imageTitle?: string;
  order?: number;
};

type SitemapRecord = {
  path: string;
  title?: string;
  image?: string;
  date?: string;
  updated?: string;
  sitemap?: SitemapMeta;
  collection: "pages" | "services" | "downloads" | "blog";
};

function escapeXml(value = "") {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function absoluteAsset(siteUrl: string, path?: string) {
  if (!path) return undefined;
  if (path.startsWith("http")) return path;
  return joinURL(siteUrl, path);
}

function pathOf(address?: string) {
  if (!address) return undefined;
  try {
    return new URL(address).pathname;
  } catch {
    return undefined;
  }
}

/** From the built-in content database: the content folder itself isn't there in the published container. */
async function readRecords(event: H3Event): Promise<SitemapRecord[]> {
  const [pages, services, downloads, blog] = await Promise.all([
    queryCollection(event, "pages").all(),
    queryCollection(event, "services").all(),
    queryCollection(event, "downloads").all(),
    queryCollection(event, "blog").all(),
  ]);
  const editable = (records: typeof pages | typeof services | typeof downloads, collection: SitemapRecord["collection"]) =>
    records.map((record) => ({
      path:
        record.route?.path ||
        pathOf(record.canonical) ||
        (collection === "downloads" ? `/downloads/${record.slug}.html` : record.slug === "home" ? "/" : `/${record.slug}.html`),
      title: record.title,
      image: record.hero?.image || record.image,
      sitemap: record.sitemap,
      collection,
    }));
  return [
    ...editable(pages, "pages"),
    ...editable(services, "services"),
    ...editable(downloads, "downloads"),
    ...blog.map((record) => ({
      path: pathOf(record.canonical) || record.path,
      title: record.title,
      image: record.image,
      date: record.date,
      updated: record.updated,
      sitemap: record.sitemap,
      collection: "blog" as const,
    })),
  ];
}

function defaultPriority(record: SitemapRecord) {
  if (record.path === "/") return "1.0";
  if (record.collection === "blog") return "0.7";
  if (record.collection === "downloads") return "0.5";
  if (record.collection === "services") return "0.9";
  return record.path === "/import-duty-calculator.html" ? "0.9" : "0.8";
}

function includeInSitemap(record: SitemapRecord) {
  if (record.sitemap?.include !== undefined) return record.sitemap.include;
  return record.collection !== "downloads";
}

function urlEntry(siteUrl: string, record: SitemapRecord) {
  const priority = String(record.sitemap?.priority || defaultPriority(record));
  const changefreq =
    record.sitemap?.changefreq ||
    (record.path === "/" || record.path === "/blog.html" || record.path === "/import-duty-calculator.html"
      ? "weekly"
      : "monthly");
  const lastmod = record.sitemap?.lastmod || record.updated || record.date || defaultLastmod;
  const image = absoluteAsset(siteUrl, record.sitemap ? record.sitemap.image : record.image);
  const imageBlock = image
    ? `
    <image:image>
      <image:loc>${escapeXml(image)}</image:loc>
      <image:title>${escapeXml(record.sitemap?.imageTitle || record.title || "Kenya Tradex logistics support")}</image:title>
    </image:image>`
    : "";

  return `  <url>
    <loc>${escapeXml(joinURL(siteUrl, record.path))}</loc>
    <lastmod>${escapeXml(lastmod)}</lastmod>
    <changefreq>${escapeXml(changefreq)}</changefreq>
    <priority>${escapeXml(priority)}</priority>${imageBlock}
  </url>`;
}

export default defineEventHandler(async (event) => {
  setHeader(event, "content-type", "application/xml; charset=utf-8");
  const siteUrl = getSiteUrl(event);

  const seen = new Set<string>();
  const records = (await readRecords(event))
    .filter(includeInSitemap)
    .filter((record) => {
      if (seen.has(record.path)) return false;
      seen.add(record.path);
      return true;
    })
    .sort((a, b) => {
      if (a.path === "/") return -1;
      if (b.path === "/") return 1;
      const orderA = a.sitemap?.order ?? Number.MAX_SAFE_INTEGER;
      const orderB = b.sitemap?.order ?? Number.MAX_SAFE_INTEGER;
      return orderA === orderB ? a.path.localeCompare(b.path) : orderA - orderB;
    });

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9 http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">
${records.map((record) => urlEntry(siteUrl, record)).join("\n")}
</urlset>
`;
});
