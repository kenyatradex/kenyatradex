<script setup lang="ts">
/** Steps along a road. The truck is wherever you've read to, and each stop is painted in once it has passed. */
const props = defineProps<{ steps: Array<string | { title: string; body: string }> }>();
const box = useTemplateRef("box");
const road = useTemplateRef("road");
const truck = useTemplateRef("truck");
const size = ref([0, 0]);
const way = ref("");
const passed = ref(props.steps.length);

let stops: number[] = [];
let goal = 0;
let at = -1;
let frame = 0;

/** From stop to stop, swinging out to the side the words aren't on. */
function lay() {
  const el = box.value;
  if (!el) return;
  const { width, height } = el.getBoundingClientRect();
  const wide = width > 760;
  const middle = wide ? width / 2 : 34;
  const swing = wide ? Math.min(150, width * 0.12) : 9;
  stops = [...el.querySelectorAll<HTMLElement>("li")].map((it) => it.offsetTop + it.offsetHeight / 2);
  let [x, y] = [middle, 0];
  let d = `M${x} ${y}`;
  stops.forEach((stop, i) => {
    const to = middle + (i % 2 ? -swing : swing);
    d += `C${x} ${y + (stop - y) * 0.5} ${to} ${stop - (stop - y) * 0.5} ${to} ${stop}`;
    [x, y] = [to, stop];
  });
  d += `C${x} ${y + (height - y) * 0.6} ${middle} ${height - (height - y) * 0.4} ${middle} ${height}`;
  size.value = [width, height];
  way.value = d;
  void nextTick(look);
}

function put(y: number) {
  const path = road.value;
  // A scroll can come in before the road is laid.
  if (!path?.getAttribute("d") || !truck.value) return;
  let [low, high] = [0, path.getTotalLength()];
  const all = high;
  for (let i = 0; i < 18; i++) {
    const middle = (low + high) / 2;
    if (path.getPointAtLength(middle).y < y) low = middle;
    else high = middle;
  }
  const here = path.getPointAtLength(low);
  const [before, after] = [path.getPointAtLength(Math.max(0, low - 14)), path.getPointAtLength(Math.min(all, low + 14))];
  const turn = (Math.atan2(after.y - before.y, after.x - before.x) * 180) / Math.PI - 90;
  truck.value.setAttribute("transform", `translate(${here.x} ${here.y}) rotate(${turn}) scale(${size.value[0]! > 760 ? 1 : 0.42})`);
  passed.value = stops.filter((stop) => stop < y + 60).length;
}

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function drive() {
  at = Math.abs(goal - at) < 0.5 ? goal : at + (goal - at) * 0.12;
  put(at);
  frame = at === goal ? 0 : requestAnimationFrame(drive);
}
function look() {
  const el = box.value;
  if (!el) return;
  const { top, height } = el.getBoundingClientRect();
  goal = still() ? 70 : Math.min(height - 80, Math.max(70, innerHeight * 0.55 - top));
  if (at < 0) at = goal;
  frame ||= requestAnimationFrame(drive);
}

onMounted(() => {
  const watcher = new ResizeObserver(lay);
  if (box.value) watcher.observe(box.value);
  addEventListener("scroll", look, { passive: true });
  onBeforeUnmount(() => {
    watcher.disconnect();
    removeEventListener("scroll", look);
    cancelAnimationFrame(frame);
  });
});
</script>

<template>
  <div ref="box" class="journey">
    <svg v-show="way" :viewBox="`0 0 ${size[0]} ${size[1]}`" aria-hidden="true">
      <path class="edge" :d="way" />
      <path ref="road" class="tar" :d="way" />
      <path class="line" :d="way" />
      <g ref="truck"><image href="/images/drawn/above-truck.webp" x="-35" y="-68" width="70" height="136" /></g>
    </svg>
    <ol>
      <li v-for="(step, index) in steps" :key="index" :class="{ passed: index < passed }">
        <p v-if="typeof step === 'string'" class="card" :class="{ named: step.startsWith('**') }"><InlineText :text="step" /></p>
        <div v-else class="card">
          <h3><InlineText :text="step.title" /></h3>
          <p><InlineText :text="step.body" /></p>
        </div>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.journey {
  position: relative;
  margin-top: 2rem;
}
svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
}
path {
  fill: none;
}
.edge {
  stroke: var(--ink);
  stroke-width: 101;
}
.tar {
  stroke: #5b4a78;
  stroke-width: 95;
}
.line {
  stroke: #fff5e0;
  stroke-dasharray: 26 24;
  stroke-width: 5;
}
ol {
  position: relative;
  display: grid;
  gap: 5.5rem;
  padding-block: 6rem;
}
li {
  width: calc(50% - 15rem);
}
li:nth-child(even) {
  justify-self: end;
}
li:nth-child(even) .card {
  --lean: 1.2deg;
}
.card {
  --lean: -1.2deg;
  border: 2.5px solid var(--ink);
  border-radius: var(--wonky);
  padding: 1.3rem 1.6rem 1.5rem;
  background: #fffaf3;
  font-size: 1.1rem;
  rotate: var(--lean);
  transition:
    background 0.5s,
    rotate 0.6s cubic-bezier(0.3, 1.8, 0.5, 1);
}
.passed .card {
  background: #ffe08f;
  rotate: 0deg;
}
.named :deep(strong:first-child) {
  display: block;
  font-family: var(--font-story);
  font-size: 1.7rem;
  font-weight: 400;
}
@media (max-width: 52rem) {
  .edge {
    stroke-width: 45;
  }
  .tar {
    stroke-width: 40;
  }
  .line {
    stroke-dasharray: 13 12;
    stroke-width: 3;
  }
  ol {
    gap: 1.6rem;
    padding-block: 3.5rem;
  }
  li,
  li:nth-child(even) {
    justify-self: end;
    width: calc(100% - 5rem);
  }
  .card {
    padding: 0.9rem 1.2rem 1rem;
    font-size: 1rem;
  }
  .named :deep(strong:first-child) {
    font-size: 1.35rem;
  }
}
</style>
