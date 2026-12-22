/**
 * Compares the site at BASE_URL (default http://127.0.0.1:4310) with what was recorded from the original static site in
 * seo/baseline.json. Anything left out on purpose is listed, with its reason, in seo/allowed.json.
 */
import { readFileSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";
import { pageFacts, sitemapFacts, words } from "./lib/page-facts.mjs";

const read = (name) => JSON.parse(readFileSync(new URL(`../seo/${name}`, import.meta.url), "utf8"));
const baseline = read("baseline.json");
const allowed = read("allowed.json");
const base = (process.env.BASE_URL || "http://127.0.0.1:4310").replace(/\/+$/, "");
const problems = [];

const excused = (kind, path, value) =>
  allowed.some((rule) => rule.kind === kind && (!rule.path || rule.path === path) && rule.values.some((v) => (kind === "text" ? words(v) === words(value) : v === value)));

async function check([path, was]) {
  const response = await fetch(base + path, { redirect: "manual" });
  if (response.status !== 200) return problems.push(`${path}: answered ${response.status}`);
  const html = await response.text();
  const now = pageFacts(html, path);
  const fail = (what, value) => problems.push(`${path}: ${what}: ${typeof value === "string" ? value : JSON.stringify(value)}`);

  if (now.title !== was.title) fail("title changed", `${was.title} -> ${now.title}`);
  if (now.canonical !== was.canonical) fail("canonical changed", `${was.canonical} -> ${now.canonical}`);
  for (const [name, content] of Object.entries(was.metas))
    if (now.metas[name] !== content && !excused("meta", path, name)) fail(`meta ${name} changed`, `${content} -> ${now.metas[name]}`);
  was.jsonLd.forEach((schema) => {
    if (!now.jsonLd.some((s) => isDeepStrictEqual(s, schema))) fail("structured data missing", `${schema["@type"] || "graph"}`);
  });
  if (now.jsonLd.length !== was.jsonLd.length) fail("structured data blocks", `${was.jsonLd.length} -> ${now.jsonLd.length}`);

  const h1 = (page) => page.headings.filter(([level]) => level === 1).map(([, text]) => words(text));
  if (!isDeepStrictEqual(h1(now), h1(was))) fail("h1 changed", `${h1(was)} -> ${h1(now)}`);
  const headings = new Set(now.headings.map(([, text]) => words(text)));
  for (const [, text] of was.headings) if (!headings.has(words(text)) && !excused("heading", path, text)) fail("heading missing", text);
  for (const text of was.sentences) if (!now.text.includes(words(text)) && !excused("text", path, text)) fail("text missing", text);
  for (const alt of was.alts) if (!now.alts.includes(alt) && !excused("alt", path, alt)) fail("image text missing", alt);
  const links = new Set(now.links);
  for (const link of was.links) if (!links.has(link) && !excused("link", path, link)) fail("link missing", link);
}

const get = async (path) => (await fetch(base + path)).text();
const [xml, robots] = await Promise.all([get("/sitemap.xml"), get("/robots.txt")]);
const sitemap = sitemapFacts(xml);
for (const [path, entry] of Object.entries(baseline.sitemap))
  if (!isDeepStrictEqual(sitemap[path], JSON.parse(JSON.stringify(entry)))) {
    const strip = (o) => JSON.stringify(o, (_, v) => v);
    if (strip(sitemap[path]) !== strip(entry)) problems.push(`sitemap ${path}: ${strip(entry)} -> ${strip(sitemap[path])}`);
  }
for (const line of baseline.robots) if (!robots.split(/\r?\n/).includes(line)) problems.push(`robots.txt: missing "${line}"`);

await Promise.all(
  baseline.redirects.map(async ([from, to]) => {
    const response = await fetch(base + from, { redirect: "manual" });
    const target = response.headers.get("location");
    if (response.status !== 301 || new URL(target, base).pathname !== to) problems.push(`redirect ${from}: ${response.status} ${target}`);
  }),
);
await Promise.all(baseline.files.map(async (path) => {
  const response = await fetch(base + path, { method: "HEAD" });
  if (response.status !== 200) problems.push(`file ${path}: ${response.status}`);
}));
const pages = Object.entries(baseline.pages);
for (let i = 0; i < pages.length; i += 6) await Promise.all(pages.slice(i, i + 6).map(check));

if (problems.length) {
  console.error(`SEO baseline: ${problems.length} differences\n${problems.map((p) => `  - ${p}`).join("\n")}`);
  process.exit(1);
}
console.log(`SEO baseline passed: ${pages.length} pages, ${Object.keys(baseline.sitemap).length} sitemap entries, ${baseline.redirects.length} redirects.`);
