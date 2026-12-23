/** The pen: turns plain shapes into inked, grainy, slightly wobbly drawings. Everything is SVG text until render.mjs. */
export const C = { ink: "#2b1b3d", coral: "#ff7d5c", red: "#e2473d", butter: "#ffd873", gold: "#f6a93c", aqua: "#8bdcd3", teal: "#2f9d9a", sky: "#c3e7f4", sage: "#a9d597", green: "#4c9c6c", cream: "#fff5e0", pink: "#ffbfae", blue: "#6f8bea", grey: "#d3d5e8", brown: "#a4602f", white: "#ffffff", steel: "#8f93b5" };
let n = 0;
export const E = (x, y, a, b = a) => `M${x - a} ${y}a${a} ${b} 0 1 0 ${a * 2} 0a${a} ${b} 0 1 0 ${-a * 2} 0Z`;
export const R = (x, y, w, h, r = 6) => `M${x + r} ${y}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}h${-(w - 2 * r)}q${-r} 0 ${-r} ${-r}v${-(h - 2 * r)}q0 ${-r} ${r} ${-r}Z`;
export const P = (...p) => `M${p.map((v, i) => (i % 2 ? v : (i ? "L" : "") + v)).join(" ")}Z`;
/** A closed shape. `inside` is drawn on it and cut to its edge; `s` is how deep the shade on its lower right goes. */
export function S(d, fill, { w = 5, s = 12, inside = "", line = C.ink, shade = C.ink, k = 0.2 } = {}) {
  const id = `c${n++}`;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill}"/><g clip-path="url(#${id})">${inside}${s ? `<g filter="url(#grain)" opacity="${k}"><path fill-rule="evenodd" fill="${shade}" d="M-900-900H4000V4000H-900Z ${d}" transform="translate(${-s} ${-s * 0.8})"/></g>` : ""}</g>${w ? L(d, w, line) : ""}`;
}
/** An ink line, gone over twice so its weight varies. */
export const L = (d, w = 5, c = C.ink) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w * 0.72}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" filter="url(#again)" fill="none" stroke="${c}" stroke-width="${w * 0.62}" stroke-linecap="round" stroke-linejoin="round"/>`;
/** Flat colour, no outline. */
export const F = (d, fill, o = 1) => `<path d="${d}" fill="${fill}" opacity="${o}"/>`;
export const G = (t, ...x) => `<g transform="${t}">${x.join("")}</g>`;
/** Drawn two ways: as it usually is, and while it's being petted. render.mjs makes a picture of each. */
export const look = (usual, petted) => `<g class="usual">${usual}</g><g class="petted" display="none">${petted}</g>`;
/** Where it can be petted. Not drawn: render.mjs notes the place. */
export const pet = (x, y, a, b = a) => `<ellipse class="pet" cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="none"/>`;
/** An eye shut in delight. */
export const glad = (x, y, r = 5, c = C.ink) => L(`M${x - r * 1.35} ${y + r * 0.55}q${r * 1.35} ${-r * 2} ${r * 2.7} 0`, Math.max(3, r * 0.62), c);
export const eye = (x, y, r = 5) => look(F(E(x, y, r, r * 1.25), C.ink) + F(E(x + r * 0.3, y - r * 0.45, r * 0.36), "#fff"), glad(x, y, r));
export const ribs = (x, y, w, h, step = 13) => Array.from({ length: Math.floor((w - 8) / step) }, (_, i) => L(`M${x + 9 + i * step} ${y + 8}v${h - 16}`, 2.6)).join("");
/** A shipping container seen a little from above. */
export function box(x, y, w, h, c, d = 16) {
  return S(P(x, y, x + d, y - d * 0.7, x + w + d, y - d * 0.7, x + w, y), c, { s: 0, inside: F(R(x, y - d, w + d, d, 0), "#fff", 0.35) }) + S(P(x + w, y, x + w + d, y - d * 0.7, x + w + d, y + h - d * 0.7, x + w, y + h), c, { s: 0, inside: F(R(x + w, y - d, d, h + d, 0), C.ink, 0.28) }) + S(R(x, y, w, h, 3), c, { s: 9, inside: ribs(x, y, w, h) });
}
export const wheel = (x, y, r) => S(E(x, y, r), "#453457", { s: 4 }) + S(E(x, y, r * 0.48), C.cream, { w: 3.5, s: 3 }) + L(`M${x} ${y - r * 0.3}v${r * 0.6}M${x - r * 0.3} ${y}h${r * 0.6}`, 2.5);
export const hat = (x, y, w, c = C.butter) => S(`M${x - w} ${y}q0 ${-w * 1.05} ${w} ${-w * 1.05}t${w} ${w * 1.05}Z`, c, { s: 7 }) + S(R(x - w * 1.25, y - 5, w * 2.5, 10, 5), c, { s: 0 }) + L(`M${x - w * 0.25} ${y - w}v${w * 0.7}M${x + w * 0.3} ${y - w}v${w * 0.7}`, 3);
export const puff = (x, y, k, c) => F([[0, 0, 60], [55, -28, 52], [115, -10, 58], [165, 8, 44], [-48, 14, 40]].map(([a, b, r]) => E(x + a * k, y + b * k, r * k, r * k * 0.82)).join(""), c);
export const DEFS = `<defs>
<filter id="hand" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="9" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="again" x="-20%" y="-20%" width="140%" height="140%" filterUnits="objectBoundingBox"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="1" seed="11"/><feDisplacementMap in="SourceGraphic" scale="5" xChannelSelector="G" yChannelSelector="R"/></filter>
<filter id="grain" filterUnits="userSpaceOnUse" x="-50" y="-50" width="2300" height="1400"><feGaussianBlur in="SourceGraphic" stdDeviation="3.5" result="b"/><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -7 4.6"/><feComposite in="b" operator="in"/></filter></defs>`;
