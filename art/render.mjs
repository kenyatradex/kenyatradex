/** node art/render.mjs [scene…]: draws the scenes into public/images/drawn and writes where each part goes. Needs Playwright (set PLAYWRIGHT to its folder). */
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { DEFS } from "./pen.mjs";
import { scenes } from "./scenes.mjs";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || "playwright");
const only = process.argv.slice(2);
const root = new URL("..", import.meta.url), out = new URL("public/images/drawn/", root), list = new URL("app/data/drawn.json", root);
mkdirSync(out, { recursive: true });
const done = existsSync(list) ? JSON.parse(readFileSync(list, "utf8")) : {};
const browser = await chromium.launch();
await Promise.all(scenes.filter(({ name }) => !only.length || only.includes(name)).map(async (scene) => {
  const page = await browser.newPage();
  const parts = [];
  for (const part of scene.parts) {
    const M = 60, W = scene.w + 2 * M, H = scene.h + 2 * M, k = scene.x;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W * k}" height="${H * k}" viewBox="${-M} ${-M} ${W} ${H}">${DEFS}<g filter="url(#hand)">${part.art}</g></svg>`;
    const { data, box } = await page.evaluate(async (svg) => {
      const image = new Image(); image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); await image.decode();
      const c = new OffscreenCanvas(image.width, image.height), g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(image, 0, 0);
      const p = g.getImageData(0, 0, c.width, c.height).data; let l = c.width, t = c.height, r = 0, b = 0;
      for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (p[(y * c.width + x) * 4 + 3] > 6) { if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y; }
      const o = new OffscreenCanvas(r - l + 1, b - t + 1); o.getContext("2d").drawImage(c, -l, -t);
      const bytes = new Uint8Array(await (await o.convertToBlob({ type: "image/webp", quality: 0.82 })).arrayBuffer()); let s = ""; for (const v of bytes) s += String.fromCharCode(v);
      return { data: btoa(s), box: [l, t, r - l + 1, b - t + 1] };
    }, svg);
    const bytes = Buffer.from(data, "base64");
    writeFileSync(new URL(`${scene.name}-${part.name}.webp`, out), bytes);
    const pc = (v, of) => +((v / of) * 100).toFixed(2);
    // `v` goes in the address, so a redrawn part isn't mixed with ones a browser has kept.
    parts.push({ name: part.name, v: createHash("sha256").update(bytes).digest("hex").slice(0, 6), on: part.on, box: [pc(box[0] / k - M, scene.w), pc(box[1] / k - M, scene.h), pc(box[2] / k, scene.w), pc(box[3] / k, scene.h)], size: [box[2], box[3]], at: part.at && [pc(part.at[0], scene.w), pc(part.at[1], scene.h)] });
  }
  done[scene.name] = { ratio: scene.w / scene.h, parts };
}));
await browser.close();
writeFileSync(list, JSON.stringify(Object.fromEntries(scenes.map(({ name }) => [name, done[name]]).filter(([, v]) => v))) + "\n");
