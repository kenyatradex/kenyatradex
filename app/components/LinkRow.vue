<script setup lang="ts">
/**
 * "Related: [a](..) | [b](..)" drawn as a row of tags. The words, and the bars between them, stay in the page.
 * `march`: the tags are leaves and ants carry them along, in one line or two. They
 * stop for a pointer, a finger or the keyboard. Without scripts, or with less motion asked for, it's a plain row.
 */
const props = defineProps<{ text: string; march?: boolean }>();
const lead = computed(() => props.text.slice(0, props.text.indexOf("[")).trim());
const links = computed(() => props.text.slice(props.text.indexOf("[")).split(" | "));

const id = useId();
/** No two neighbours alike: the counts share no factor, so the same leaf takes 210 to come round again. */
const COLOURS = ["#b9dc8f", "#f5c67c", "#8fcfa6", "#dfe38a", "#f2ab86", "#a8d9c0", "#d2c26a"];
const HEIGHTS = [3.5, 4.1, 3.7, 3.9, 3.4];
const looks = (index: number) => ({
  "--leaf": COLOURS[index % COLOURS.length],
  "--tall": `${HEIGHTS[index % HEIGHTS.length]}rem`,
  "--tilt": `${[-1.6, 0.8, -0.4, 1.7][index % 4]}deg`,
  "--flip": index % 4 > 1 ? -1 : 1,
});

const PACE = 34;
const GAP = 34;
type Leaf = { el: HTMLElement; at: number; wide: number };
type Line = { leaves: Leaf[]; long: number; gone: number; way: 1 | -1 };

const trail = useTemplateRef("trail");
const marching = ref(false);
let lines: Line[] = [];
let width = 0;
let pace = 1;
let held = false;
let seen = false;
let frame = 0;
let last = 0;
let resting: ReturnType<typeof setTimeout> | undefined;

/** Shares the leaves out over the lines, then hangs each at its place in its line. */
function form() {
  const box = trail.value;
  if (!box) return;
  const all = [...box.querySelectorAll<HTMLElement>(".leaf")].map((el) => ({ el, at: 0, wide: el.offsetWidth + GAP }));
  const total = all.reduce((sum, { wide }) => sum + wide, 0);
  width = box.clientWidth;
  const count = Math.max(1, Math.min(2, Math.round(total / (width * 1.1))));
  lines = Array.from({ length: count }, (_, i) => ({ leaves: [], long: 0, gone: 0, way: i % 2 ? -1 : 1 }));
  for (const leaf of all) {
    const line = lines.reduce((short, it) => (it.long < short.long - 1 ? it : short));
    leaf.at = line.long;
    line.long += leaf.wide;
    line.leaves.push(leaf);
  }
  lines.forEach((line, i) => {
    // Room for the longest leaf to be wholly out of sight before it comes round again.
    line.long = Math.max(line.long, width + Math.max(...line.leaves.map(({ wide }) => wide)));
    for (const { el } of line.leaves) {
      el.style.setProperty("--line", String(i));
      el.classList.toggle("back", line.way < 0);
    }
  });
  box.style.setProperty("--lines", String(count));
  put();
}
const spot = (line: Line, leaf: Leaf) => {
  const round = (((leaf.at + line.gone * line.way) % line.long) + line.long) % line.long;
  return round > width ? round - line.long : round;
};
function put() {
  for (const line of lines) for (const leaf of line.leaves) leaf.el.style.transform = `translateX(${spot(line, leaf).toFixed(2)}px)`;
}
function step(time: number) {
  const dt = Math.min(0.05, (time - last) / 1000 || 0.016);
  last = time;
  pace += ((held ? 0 : 1) - pace) * Math.min(1, dt * 7);
  if (held && pace < 0.02) pace = 0;
  for (const line of lines) line.gone += PACE * pace * dt;
  put();
  trail.value?.classList.toggle("halted", pace < 0.25);
  frame = seen && !(held && !pace) ? requestAnimationFrame(step) : 0;
}
function start() {
  if (frame || !marching.value || !seen) return;
  last = 0;
  frame = requestAnimationFrame(step);
}
function hold(on: boolean) {
  clearTimeout(resting);
  held = on;
  start();
}
/** A finger has no "leaving", so they wait a while and walk on. */
function touch(event: PointerEvent) {
  if (event.pointerType === "mouse") return;
  hold(true);
  resting = setTimeout(() => hold(false), 5000);
}
/** The keyboard can reach a leaf that's out of sight: bring it in. */
function reach(event: FocusEvent) {
  if (!(event.target as HTMLElement).matches(":focus-visible")) return;
  hold(true);
  for (const line of lines) {
    const leaf = line.leaves.find(({ el }) => el.contains(event.target as Node));
    if (!leaf) continue;
    const x = spot(line, leaf);
    const inside = Math.max(24, Math.min(width - leaf.wide, x));
    line.gone += (inside - x) * line.way;
  }
  put();
}

const watchers: Array<{ disconnect: () => void }> = [];
onMounted(async () => {
  const box = trail.value;
  if (!props.march || !box || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  marching.value = true;
  await nextTick();
  await document.fonts?.ready;
  if (!box.isConnected) return;
  form();
  const size = new ResizeObserver(() => box.clientWidth !== width && form());
  size.observe(box);
  const sight = new IntersectionObserver(([entry]) => {
    seen = !!entry?.isIntersecting;
    start();
  });
  sight.observe(box);
  watchers.push(size, sight);
});
onBeforeUnmount(() => {
  for (const it of watchers) it.disconnect();
  seen = false;
  clearTimeout(resting);
  cancelAnimationFrame(frame);
});
</script>

<template>
  <div class="link-row" :class="{ marching, wide: march }">
    <p v-if="lead" class="row-name">{{ lead }}</p>
    <svg class="kinds" aria-hidden="true">
      <template v-for="(leaf, kind) in LEAVES.slice(0, links.length)" :key="kind">
        <path v-for="(line, name) in leaf" :id="`${id}${name}${kind}`" :key="name" :d="line" vector-effect="non-scaling-stroke" />
      </template>
    </svg>
    <p
      ref="trail"
      class="trail"
      @pointerenter="$event.pointerType === 'mouse' && hold(true)"
      @pointerleave="$event.pointerType === 'mouse' && hold(false)"
      @pointerdown="touch"
      @focusin="reach"
      @focusout="hold(false)"
    >
      <template v-for="(link, index) in links" :key="link">
        <span v-if="index" hidden> | </span><span class="leaf" :style="looks(index)"
          ><span class="blade"
            ><svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true">
              <use v-for="name in ['edge', 'veins', 'stem']" :key="name" :class="name" :href="`#${id}${name}${index % LEAVES.length}`" /></svg
            ><InlineText :text="link" /></span
          ><i v-if="marching" class="ants" aria-hidden="true" /></span>
      </template>
    </p>
  </div>
</template>

<style scoped>
/* The ants cross the whole page; the words line up with the rest of it. */
.wide .row-name,
.wide:not(.marching) .trail {
  width: min(var(--site-width), 100% - var(--site-gutter) * 2);
  margin-inline: auto;
}
.row-name {
  margin-bottom: 0.6rem;
  font-weight: 700;
}
.trail {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
}
.leaf {
  position: relative;
}
.kinds {
  position: absolute;
  width: 0;
  height: 0;
}
.blade {
  position: relative;
  display: block;
  rotate: var(--tilt);
}
/* The leaf stretches to fit its words; its outline doesn't. */
.blade svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
  transform: scaleY(var(--flip));
}
use {
  fill: none;
  stroke: var(--ink);
  stroke-width: 2.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.edge {
  fill: var(--leaf);
  transition: fill 0.2s;
}
.veins {
  stroke: color-mix(in oklab, var(--leaf) 80%, #2f6b3a);
  stroke-width: 2;
}
.stem {
  stroke-width: 4;
}
.blade:has(a:is(:hover, :focus-visible)) .edge {
  fill: #ffd873;
}
.leaf :deep(a) {
  position: relative;
  display: inline-flex;
  align-items: center;
  min-height: var(--tall);
  padding: 0.3rem 2.4rem;
  color: var(--ink);
  font-weight: 700;
  line-height: 1.2;
  text-decoration: none;
}

.marching .trail {
  position: relative;
  display: block;
  overflow: clip;
  height: calc(var(--lines, 1) * 6.4rem);
}
.marching .leaf {
  position: absolute;
  top: calc(var(--line, 0) * 6.4rem + 4.5rem - var(--tall));
  left: 0;
  white-space: nowrap;
  will-change: transform;
}
.marching .blade {
  animation: carried 0.9s ease-in-out infinite alternate;
}
.marching .leaf:nth-of-type(4n + 3) .blade {
  animation-delay: -0.5s;
}
@keyframes carried {
  from {
    transform: rotate(-0.7deg);
  }
  to {
    transform: rotate(0.7deg) translateY(-2px);
  }
}
/* As many whole ants as fit under the leaf, in two poses. */
.ants {
  position: absolute;
  inset: calc(100% - 0.35rem) 1.9rem auto;
  height: 1.75rem;
  pointer-events: none;
}
.back .ants {
  transform: scaleX(-1);
}
.ants::before,
.ants::after {
  position: absolute;
  inset: 0;
  background: url("/images/drawn/porter-a.svg") 0 0 / 3rem 100% space no-repeat;
  content: "";
  animation: pose 0.3s steps(1) infinite;
}
.ants::after {
  background-image: url("/images/drawn/porter-b.svg");
  animation-delay: -0.15s;
}
@keyframes pose {
  0% {
    opacity: 1;
  }
  50%,
  100% {
    opacity: 0;
  }
}
.halted .ants::before,
.halted .ants::after,
.halted .blade {
  animation-play-state: paused;
}
</style>
