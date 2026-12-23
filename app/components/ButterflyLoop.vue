<script setup lang="ts">
/**
 * One butterfly with two places to sit: the WhatsApp button at the bottom and the button in the menu. It flies in and lands
 * at the bottom, where its touch colours the button (WhatsAppButton.vue); after a while it moves to the top and stays.
 * Point at the one it's on and it's off to the other. Where the menu is folded away, the top place is the logo.
 * Click it, or wave the mouse at it, and it's shooed: it leaves and isn't back for three minutes, on any page.
 */
type Spot = { x: number; y: number; size: number; tilt: number };
type Place = "bottom" | "top";
const PLACES: Record<Place, Array<[selector: string, spot: (box: DOMRect) => Spot]>> = {
  bottom: [[".chat", ({ left, top, height }) => ({ x: left + height * 0.56, y: top - 11, size: height / 62, tilt: -16 })]],
  top: [
    [".site-header li .inked", ({ right, top }) => ({ x: right + 1, y: top + 9, size: 0.78, tilt: 14 })],
    [".site-header .brand img", ({ right, top }) => ({ x: right - 3, y: top + 9, size: 0.7, tilt: 14 })],
  ],
};
/** Ways to go, in parts of the window. */
const ARRIVE = { by: [[0.3, 0.3], [0.55, 0.55], [0.8, 0.4]], seconds: 4.2 };
const GO: Record<Place, { by: number[][]; seconds: number }> = {
  top: { by: [[0.8, 0.62], [0.55, 0.5], [0.72, 0.24]], seconds: 4.6 },
  bottom: { by: [[0.62, 0.2], [0.28, 0.36], [0.42, 0.68], [0.76, 0.52]], seconds: 6.5 },
};
const STAYS = 25;
const SHOOED = 180_000;
const BACK = "butterfly-back";

const el = useTemplateRef("el");
const here = ref(false);
const flying = ref(false);
const startled = ref(false);
/** Kept from page to page, so the button is green on the next one. */
const landed = useState("butterfly", () => false);

/** It has been seen: until then it's not on its button yet. */
let come = false;
let place: Place = "bottom";
/** `out` is where it leaves the window when it's shooed. */
let trip: { from: Spot; by: number[][]; seconds: number; at: number; out?: Spot } | undefined;
let away = false;
let still = false;
let now: Spot = { x: 0, y: 0, size: 1, tilt: 0 };
let frame = 0;
let last = 0;
let watchUntil = 0;
let leave: ReturnType<typeof setTimeout> | undefined;
let calm: ReturnType<typeof setTimeout> | undefined;

function find(name: Place) {
  for (const [selector, spot] of PLACES[name]) {
    const perch = document.querySelector<HTMLElement>(selector);
    if (perch?.getClientRects().length) return { perch, spot: spot(perch.getBoundingClientRect()) };
  }
}
/** The place it's going to, or the other one on pages that don't have it. */
const goal = () => find(place) || find(place === "top" ? "bottom" : "top");

function fly(to: Place, { by, seconds }: { by: number[][]; seconds: number } = GO[to]) {
  clearTimeout(leave);
  come = true;
  place = to;
  trip = { from: now, seconds, at: 0, by: by.map(([x, y]) => [(x! + (Math.random() - 0.5) * 0.08) * innerWidth, (y! + (Math.random() - 0.5) * 0.08) * innerHeight]) };
  flying.value = true;
  wake();
}
function savedBack() {
  try {
    return Number(sessionStorage.getItem(BACK)) || 0;
  } catch {
    return 0;
  }
}
/** Gone until `back`, which outlives a reload. */
function stayAway(back: number) {
  away = true;
  come = false;
  clearTimeout(leave);
  leave = setTimeout(() => {
    away = false;
    if (still) {
      come = true;
      return wake();
    }
    now = { x: -60, y: innerHeight * 0.35, size: 1, tilt: 20 };
    fly("bottom", ARRIVE);
  }, Math.max(0, back - Date.now()));
}
function shoo() {
  if (away || !come || trip?.out) return;
  const back = Date.now() + SHOOED;
  try {
    sessionStorage.setItem(BACK, String(back));
  } catch {
    // Without storage it's only forgotten on a reload.
  }
  if (still) {
    stayAway(back);
    return wake();
  }
  clearTimeout(leave);
  const side = now.x > innerWidth / 2 ? 1 : -1;
  const out = { x: side > 0 ? innerWidth + 90 : -90, y: Math.max(-60, now.y - innerHeight * 0.35), size: 1, tilt: side * 20 };
  trip = { from: now, seconds: 1.7, at: 0, out, by: [[now.x - side * 70, now.y + (now.y < 160 ? 90 : -90)], [now.x - side * 10, now.y + (now.y < 160 ? 150 : -190)]] };
  flying.value = true;
  wake();
}
/** Two quick passes close by are a wave. One is only somebody on their way somewhere. */
let hand: { x: number; y: number; at: number } | undefined;
let passes: number[] = [];
let close = false;
function waved({ clientX: x, clientY: y, pointerType, timeStamp: at }: PointerEvent) {
  const was = hand;
  hand = { x, y, at };
  if (pointerType !== "mouse" || !was || away || at - was.at > 120) return;
  // The nearest this stretch of the move came to it.
  const [dx, dy] = [x - was.x, y - was.y];
  const far = dx * dx + dy * dy;
  const t = far ? Math.max(0, Math.min(1, ((now.x - was.x) * dx + (now.y - was.y) * dy) / far)) : 0;
  const near = Math.hypot(was.x + dx * t - now.x, was.y + dy * t - now.y) < 75;
  const quick = Math.sqrt(far) / Math.max(1, at - was.at) > 0.9;
  if (near && quick && !close) passes = [...passes.filter((pass) => at - pass < 1100), at];
  close = near && Math.hypot(x - now.x, y - now.y) < 75;
  if (passes.length < 2) return;
  passes = [];
  shoo();
}
/** The button it sits on still works as a button, right up to the wings. */
function swatted({ clientX, clientY, target }: PointerEvent) {
  if (target instanceof Element && target.closest("a, button, input, textarea, select, label")) return;
  if (Math.hypot(clientX - now.x, clientY - now.y) < 34) shoo();
}

/** A smooth line through all the points (Catmull-Rom). */
function along(points: number[][], t: number) {
  const reach = t * (points.length - 1);
  const i = Math.min(points.length - 2, Math.floor(reach));
  const u = reach - i;
  const [a, b, c, d] = [points[i - 1] || points[i]!, points[i]!, points[i + 1]!, points[i + 2] || points[i + 1]!];
  return [0, 1].map((k) => 0.5 * (2 * b[k]! + (c[k]! - a[k]!) * u + (2 * a[k]! - 5 * b[k]! + 4 * c[k]! - d[k]!) * u * u + (3 * b[k]! - a[k]! - 3 * c[k]! + d[k]!) * u ** 3)) as [number, number];
}
function land() {
  trip = undefined;
  flying.value = false;
  landed.value = true;
  const perch = goal()?.perch;
  perch?.animate([{}, { translate: "0 4px" }, { translate: "0 -2px" }, {}], { duration: 500, easing: "ease-out" });
  if (perch?.matches(":hover")) leave = setTimeout(() => (perch.matches(":hover") || place === "bottom") && fly(place === "bottom" ? "top" : "bottom"), 900);
  else if (place === "bottom") leave = setTimeout(() => fly("top"), STAYS * 1000);
}

function step(time: number) {
  const dt = Math.min(0.05, (time - last) / 1000 || 0.016);
  last = time;
  const spot = trip?.out || goal()?.spot;
  if (trip && spot) {
    trip.at = Math.min(1, trip.at + dt / trip.seconds);
    const t = trip.out ? 1 - (1 - trip.at) ** 1.6 : soft(trip.at);
    const [x, y] = along([[trip.from.x, trip.from.y], ...trip.by, [spot.x, spot.y]], t);
    // It bobs on every wingbeat and leans into where it's going, less and less as it comes down.
    const loose = Math.sin(Math.PI * trip.at);
    const lean = Math.max(-26, Math.min(26, ((x - now.x) / dt) * 0.05));
    const tilt = lean * loose + (trip.from.tilt * (1 - t) + spot.tilt * t) * (1 - loose);
    now = { x, y: y + Math.sin(time / 130) * 7 * loose, size: trip.from.size * (1 - t) + spot.size * t, tilt: now.tilt + (tilt - now.tilt) * Math.min(1, dt * 9) };
    if (trip.at === 1 && trip.out) {
      trip = undefined;
      flying.value = false;
      stayAway(savedBack() || Date.now() + SHOOED);
    } else if (trip.at === 1) land();
  } else if (spot && come) now = spot;
  if (el.value) {
    el.value.style.transform = `translate(${now.x.toFixed(1)}px, ${now.y.toFixed(1)}px) translate(-50%, -50%) rotate(${now.tilt.toFixed(1)}deg) scale(${now.size.toFixed(3)})`;
    el.value.style.visibility = trip || (spot && come) ? "visible" : "hidden";
  }
  frame = trip || time < watchUntil ? requestAnimationFrame(step) : 0;
}
/** Sitting still costs nothing; it only looks where its button is while that may be moving. */
function wake() {
  watchUntil = performance.now() + 2200;
  if (frame) return;
  last = 0;
  frame = requestAnimationFrame(step);
}

let deep = false;
function scrolled() {
  wake();
  // The button at the bottom tucks in here, and the menu becomes a sign near the top.
  const past = scrollY > (place === "bottom" ? 500 : 24);
  if (past === deep) return;
  deep = past;
  if (trip) return;
  startled.value = true;
  clearTimeout(calm);
  calm = setTimeout(() => (startled.value = false), 1100);
}
function disturbed({ target }: Event) {
  if (!trip && !away && goal()?.perch.contains(target as Node)) fly(place === "bottom" ? "top" : "bottom");
}

useNuxtApp().hook("page:finish", () => {
  if (here.value) wake();
});
onMounted(async () => {
  here.value = true;
  await nextTick();
  addEventListener("scroll", scrolled, { passive: true });
  addEventListener("resize", wake);
  // With less motion asked for, it just sits at the bottom.
  still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.addEventListener("pointerdown", swatted);
  if (still) landed.value = true;
  if (savedBack() > Date.now()) stayAway(savedBack());
  else if (still) come = true;
  else {
    now = { x: -60, y: innerHeight * 0.35, size: 1, tilt: 20 };
    leave = setTimeout(() => fly("bottom", ARRIVE), 800);
  }
  if (still) return wake();
  document.addEventListener("pointermove", waved, { passive: true });
  document.addEventListener("pointerover", disturbed);
  document.addEventListener("focusin", disturbed);
});
onBeforeUnmount(() => {
  cancelAnimationFrame(frame);
  clearTimeout(leave);
  clearTimeout(calm);
  removeEventListener("scroll", scrolled);
  removeEventListener("resize", wake);
  document.removeEventListener("pointerdown", swatted);
  document.removeEventListener("pointermove", waved);
  document.removeEventListener("pointerover", disturbed);
  document.removeEventListener("focusin", disturbed);
});
</script>

<template>
  <div v-if="here" ref="el" class="butterfly-loop" :class="{ flying, startled }" aria-hidden="true">
    <div class="hop"><DrawnScene name="butterfly" eager /></div>
  </div>
</template>

<style scoped>
.butterfly-loop {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 60;
  width: 3.7rem;
  visibility: hidden;
  pointer-events: none;
  view-transition-name: butterfly;
}
@media (prefers-reduced-motion: no-preference) {
  .butterfly-loop :deep(.part) {
    animation: fold-left 2.6s ease-in-out infinite alternate;
  }
  .butterfly-loop :deep(.wing-r) {
    animation-name: fold-right;
  }
  .butterfly-loop :deep(.body) {
    animation: none;
  }
  .butterfly-loop:is(.flying, .startled) :deep(.part) {
    animation-duration: 0.13s;
  }
  .startled .hop {
    animation: hop 1.1s ease-in-out;
  }
}
@keyframes hop {
  30% {
    translate: 0.3rem -1.1rem;
  }
  55% {
    translate: -0.4rem -0.6rem;
  }
  75% {
    translate: 0.1rem -0.8rem;
  }
}
@keyframes fold-left {
  to {
    transform: scaleX(0.32) skewY(9deg);
  }
}
@keyframes fold-right {
  to {
    transform: scaleX(0.32) skewY(-9deg);
  }
}
</style>
