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
    const M = 60, left = M + (part.left || 0), W = scene.w + left + M + (part.right || 0), H = scene.h + 2 * M, k = scene.x;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W * k}" height="${H * k}" viewBox="${-left} ${-M} ${W} ${H}">${DEFS}<g filter="url(#hand)">${part.art}</g></svg>`;
    const petted = svg.replaceAll('<g class="usual">', '<g display="none">').replaceAll('<g class="petted" display="none">', "<g>");
    const drawing = await page.evaluate(async ([svg, petted, left, M, k]) => {
      const read = async (svg) => {
        const image = new Image(); image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); await image.decode();
        const c = new OffscreenCanvas(image.width, image.height), g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(image, 0, 0);
        return { c, p: g.getImageData(0, 0, c.width, c.height).data };
      };
      /** The smallest picture that holds every point that counts. */
      const cut = async ({ c, p }, counts) => {
        let l = c.width, t = c.height, r = 0, b = 0;
        for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (counts(p, (y * c.width + x) * 4)) { if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y; }
        const o = new OffscreenCanvas(r - l + 1, b - t + 1); o.getContext("2d").drawImage(c, -l, -t);
        const bytes = new Uint8Array(await (await o.convertToBlob({ type: "image/webp", quality: 0.82 })).arrayBuffer()); let s = ""; for (const v of bytes) s += String.fromCharCode(v);
        return { data: btoa(s), box: [l, t, r - l + 1, b - t + 1] };
      };
      const usual = await read(svg);
      const all = await cut(usual, (p, i) => p[i + 3] > 6);
      const changed = petted !== svg && await cut(await read(petted), (p, i) => Math.abs(p[i] - usual.p[i]) + Math.abs(p[i + 1] - usual.p[i + 1]) + Math.abs(p[i + 2] - usual.p[i + 2]) > 24);
      document.body.innerHTML = svg;
      const from = document.querySelector("svg").getBoundingClientRect();
      const pets = [...document.querySelectorAll(".pet")].map((it) => it.getBoundingClientRect()).map((it) => [(it.x - from.x) / k - left, (it.y - from.y) / k - M, it.width / k, it.height / k]);
      return { all, changed, pets };
    }, [svg, petted, left, M, k]);
    const pc = (v, of) => +((v / of) * 100).toFixed(2);
    const share = ([x, y, w, h]) => [pc(x, scene.w), pc(y, scene.h), pc(w, scene.w), pc(h, scene.h)];
    // `v` goes in the address, so a redrawn part isn't mixed with ones a browser has kept.
    const save = ({ data, box: [x, y, w, h] }, file) => {
      const bytes = Buffer.from(data, "base64");
      writeFileSync(new URL(`${scene.name}-${file}.webp`, out), bytes);
      return { v: createHash("sha256").update(bytes).digest("hex").slice(0, 6), box: share([x / k - left, y / k - M, w / k, h / k]), size: [w, h] };
    };
    const { v, box, size } = save(drawing.all, part.name);
    parts.push({ name: part.name, v, on: part.on, box, size, at: part.at && [pc(part.at[0], scene.w), pc(part.at[1], scene.h)], pets: drawing.pets.length ? drawing.pets.map(share) : undefined, glad: drawing.changed ? save(drawing.changed, `${part.name}-glad`) : undefined });
  }
  done[scene.name] = { ratio: scene.w / scene.h, parts };
}));
await browser.close();
writeFileSync(list, JSON.stringify(Object.fromEntries(scenes.map(({ name }) => [name, done[name]]).filter(([, v]) => v))) + "\n");
