/** What a search engine can read in a page of HTML. Used on the original site to record it, and on ours to compare. */
const entities = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—", rarr: "→", copy: "©", rsquo: "’", lsquo: "‘" };

export const decode = (value) =>
  value
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&([a-z]+);/gi, (all, name) => entities[name.toLowerCase()] ?? all);
const squash = (value) => value.replace(/[\s\u00a0]+/g, " ").trim();
const strip = (html) => squash(decode(html.replace(/<[^>]+>/g, " ")));

/** Letters and digits only, so markup, spacing and punctuation can change without counting as a change of words. */
export const words = (value) => value.toLowerCase().replace(/[^\p{L}\p{N}%$]+/gu, "");

function attributes(tag) {
  return Object.fromEntries(
    [...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map((m) => [m[1].toLowerCase(), decode(m[2] ?? m[3])]),
  );
}

export function pageFacts(html, path, origin = "https://kenyatradex.africa") {
  const jsonLd = [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => JSON.parse(m[1]));
  const page = html.replace(/<!--[\s\S]*?-->/g, "").replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1>/gi, "");
  const [head = "", body = page] = page.split(/<body[^>]*>/i);
  const metas = {};
  for (const [tag] of head.matchAll(/<meta\b[^>]*>/gi)) {
    const a = attributes(tag);
    const name = a.name || a.property;
    if (name && !/^(viewport|theme-color|google|msvalidate|mobile|apple|application)/.test(name)) metas[name] = a.content;
  }
  const canonical = [...head.matchAll(/<link\b[^>]*>/gi)].map(([tag]) => attributes(tag)).find((a) => a.rel === "canonical")?.href;
  const inside = body.replace(/<form\b[\s\S]*?<\/form>/gi, "").replace(/<(select|button|svg)\b[\s\S]*?<\/\1>/gi, " ");
  const links = [...body.matchAll(/<a\b[^>]*>/gi)]
    .map(([tag]) => attributes(tag).href)
    .filter((href) => href && !href.startsWith("#") && !href.startsWith("javascript"))
    .map((href) => {
      const url = new URL(href, origin + path);
      return url.origin === origin ? (url.pathname === "/index.html" ? "/" : url.pathname) + url.hash : url.href;
    });
  return {
    title: strip(head.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || ""),
    canonical,
    metas,
    jsonLd,
    headings: [...body.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)].map((m) => [Number(m[1]), strip(m[2])]).filter((h) => h[1]),
    alts: [...new Set([...body.matchAll(/<img\b[^>]*>/gi)].map(([tag]) => squash(attributes(tag).alt || "")).filter(Boolean))],
    links: [...new Set(links)].sort(),
    ids: [...new Set([...body.matchAll(/<[a-z][^>]*\sid="([^"]+)"/gi)].map((m) => m[1]))],
    html: inside,
    text: words(strip(body)),
  };
}

/** The page's own sentences, without its header, footer and controls. */
export function sentences(html) {
  return [
    ...new Set(
      html
        .replace(/<(header|footer)\b[\s\S]*?<\/\1>/gi, " ")
        .split(/<\/?(?:p|li|h[1-6]|div|section|td|th|tr|table|ul|ol|article|aside|summary|details|nav|figure|label|a|br|small)\b[^>]*>/i)
        .map(strip)
        .filter((s) => words(s).length > 11),
    ),
  ];
}

export function sitemapFacts(xml) {
  return Object.fromEntries(
    [...xml.replace(/<!--[\s\S]*?-->/g, "").matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, entry]) => {
      const get = (tag) => decode(entry.match(new RegExp(`<${tag}>([^<]*)`))?.[1] || "") || undefined;
      const { loc, ...rest } = { loc: get("loc"), lastmod: get("lastmod"), changefreq: get("changefreq"), priority: get("priority"), image: get("image:loc"), imageTitle: get("image:title") };
      return [new URL(loc).pathname, rest];
    }),
  );
}
