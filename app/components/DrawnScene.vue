<script setup lang="ts">
/** A drawing in separate parts, so each can move. Drawn by art/render.mjs. `on` is set while it's on screen; without it, the finished picture. */
import drawn from "~/data/drawn.json";

type Part = { name: string; on?: string; box: number[]; size: number[]; at?: number[] };
const props = defineProps<{ name: keyof typeof drawn; eager?: boolean }>();
const scene = computed(() => drawn[props.name] as { ratio: number; parts: Part[] });
const parts = computed(() =>
  scene.value.parts.filter(({ on }) => !on).map((part) => ({ ...part, held: scene.value.parts.filter(({ on }) => on === part.name) })),
);
const place = ({ box: [x, y, w, h] }: Part) => ({ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` });
const turn = ({ at }: Part) => (at ? { transformOrigin: `${at[0]}% ${at[1]}%` } : undefined);
const picture = (part: Part) => ({
  src: `/images/drawn/${props.name}-${part.name}.webp`,
  width: part.size[0],
  height: part.size[1],
  loading: props.eager ? ("eager" as const) : ("lazy" as const),
});

const el = useTemplateRef("el");
const on = ref(false);
onMounted(() => {
  const watcher = new IntersectionObserver(([entry]) => (on.value = !!entry?.isIntersecting), { threshold: props.eager ? 0 : 0.45 });
  if (el.value) watcher.observe(el.value);
  onBeforeUnmount(() => watcher.disconnect());
});
</script>

<template>
  <div ref="el" class="scene" :class="[name, { on }]" :style="{ aspectRatio: scene.ratio }" aria-hidden="true">
    <div v-for="part in parts" :key="part.name" class="part" :class="part.name" :style="turn(part)">
      <div v-for="held in part.held.filter(({ name: n }) => n === 'load')" :key="held.name" class="part" :class="held.name" :style="turn(held)">
        <img v-bind="picture(held)" alt="" :style="place(held)" />
      </div>
      <img v-bind="picture(part)" alt="" :style="place(part)" />
      <div v-for="held in part.held.filter(({ name: n }) => n !== 'load')" :key="held.name" class="part" :class="held.name" :style="turn(held)">
        <img v-bind="picture(held)" alt="" :style="place(held)" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.scene {
  position: relative;
}
.part {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
img {
  position: absolute;
  max-width: none;
}
.wink {
  opacity: 0;
}
.clearing .arm {
  transform: rotate(-58deg);
}
.store .door {
  transform: scaleY(0.12);
}

@media (prefers-reduced-motion: no-preference) {
  /* The harbour keeps going gently for as long as it's on screen. */
  :is(.hero, .night) .part {
    animation: var(--move, none) var(--for, 6s) var(--wait, 0s) ease-in-out infinite alternate paused;
  }
  :is(.hero, .night).on .part {
    animation-play-state: running;
  }
  .cloud-a { --move: drawn-drift; --for: 38s; }
  .cloud-b { --move: drawn-drift; --for: 52s; --far: -4%; }
  .cloud-c { --move: drawn-drift; --for: 30s; --far: 4%; }
  .hero .plane { --move: drawn-hover; --for: 4.5s; }
  .sea-back { --move: drawn-drift; --for: 7s; --far: 1.6%; }
  .sea-mid { --move: drawn-drift; --for: 6s; --far: -2.2%; }
  .sea-front { --move: drawn-drift; --for: 5s; --far: 2.4%; }
  .hero .ship { --move: drawn-float; --for: 3.6s; }
  .hippo { --move: drawn-float; --for: 2.9s; --wait: -1s; }
  .neck { --move: drawn-nod; --for: 4.2s; }
  .load { --move: drawn-sway; --for: 2.6s; }
  .hero .truck { --move: drawn-idle; --for: 0.35s; }
  .night .moon { --move: drawn-tilt; --for: 5s; }
  .night .beam { --move: drawn-sweep; --for: 7s; }
  .night .stars { --move: drawn-twinkle; --for: 2.4s; }
  :is(.hero, .night) .wink { animation: drawn-wink 5.5s steps(1) infinite; }

  /* The small ones tell their story once when they come into view, and again when pointed at. */
  .on:not(.hero, .night) .part {
    animation: var(--act, none) var(--for, 1s) var(--wait, 0s) var(--ease, cubic-bezier(0.3, 0.8, 0.3, 1)) var(--times, 1) both;
  }
  .customs .stamp { --act: drawn-stamp; --for: 1.7s; --wait: 0.3s; --ease: ease-in-out; }
  .customs .mark { --act: drawn-marked; --for: 1.7s; --wait: 0.3s; }
  .clearing .arm { --act: drawn-raise; --for: 1.5s; --wait: 0.4s; --ease: cubic-bezier(0.4, 0, 0.2, 1.3); }
  .ocean .ship { --act: drawn-rock; --for: 2.2s; --times: 3; --ease: ease-in-out; }
  .ocean .front { --act: drawn-slosh; --for: 2.2s; --times: 3; --ease: ease-in-out; }
  .air .plane { --act: drawn-arrive; --for: 2s; }
  .air .drop { --act: drawn-parachute; --for: 2.4s; --wait: 1.1s; --ease: ease-out; }
  .air .cloud, .air .cloud-far { --act: drawn-slip; --for: 3s; }
  .road .truck { --act: drawn-trundle; --for: 0.3s; --times: 11; --ease: ease-in-out; }
  .road .dashes { --act: drawn-dash; --for: 0.55s; --times: 6; --ease: linear; }
  .road [class*="wheel"] { --act: drawn-roll; --for: 1.1s; --times: 3; --ease: linear; }
  .store .door { --act: drawn-open; --for: 1.4s; --wait: 0.3s; --ease: cubic-bezier(0.5, 0, 0.2, 1); }
  .store .meerkat { --act: drawn-pop; --for: 0.6s; --wait: 1.5s; --ease: cubic-bezier(0.3, 1.6, 0.5, 1); }
  .project .digger { --act: drawn-carry; --for: 3s; --ease: linear; }
  .project [class*="ant-"] { --act: drawn-march; --for: 3s; --ease: linear; }
  .scene.car > .part:is(.car, .wheel-a, .wheel-b) { --act: drawn-ramp; --for: 1.8s; --wait: 0.3s; --ease: cubic-bezier(0.5, 0, 0.3, 1); transform-origin: 70% 76.9% !important; }
  .china .parcels { --act: drawn-land; --for: 0.9s; --wait: 0.3s; --ease: cubic-bezier(0.3, 1.4, 0.5, 1); }
  .china .panda { --act: drawn-wiggle; --for: 1.1s; --wait: 0.8s; --times: 2; --ease: ease-in-out; }
  .china .lamps { --act: drawn-swing; --for: 2.2s; --times: 2; --ease: ease-in-out; }
}
</style>

<!-- Not scoped: Vue renames scoped keyframes, but not where a variable names them. -->
<style>
@keyframes drawn-drift { to { transform: translateX(var(--far, 5%)); } }
@keyframes drawn-hover { from { transform: translate(-0.6%, 0.8%) rotate(1deg); } to { transform: translate(0.8%, -0.8%) rotate(-2deg); } }
@keyframes drawn-float { from { transform: translateY(-0.5%) rotate(-0.7deg); } to { transform: translateY(0.9%) rotate(0.8deg); } }
@keyframes drawn-nod { from { transform: rotate(0.8deg); } to { transform: rotate(-3deg); } }
@keyframes drawn-sway { from { transform: rotate(-2deg); } to { transform: rotate(4.4deg); } }
@keyframes drawn-idle { to { transform: translateY(0.22%); } }
@keyframes drawn-tilt { from { transform: rotate(-5deg); } to { transform: rotate(5deg); } }
@keyframes drawn-sweep { from { transform: rotate(-7deg); } to { transform: rotate(10deg); } }
@keyframes drawn-twinkle { to { opacity: 0.45; } }
@keyframes drawn-wink { 0%, 100% { opacity: 0; } 94% { opacity: 1; } 97% { opacity: 0; } }
@keyframes drawn-stamp { 0%, 15% { transform: none; } 42%, 52% { transform: translateY(17%); } 80%, 100% { transform: none; } }
@keyframes drawn-marked { 0%, 45% { opacity: 0; } 46%, 100% { opacity: 1; } }
@keyframes drawn-raise { from { transform: none; } to { transform: rotate(-58deg); } }
@keyframes drawn-rock { 25% { transform: rotate(-3deg) translateY(2%); } 75% { transform: rotate(3deg) translateY(-1%); } }
@keyframes drawn-slosh { 50% { transform: translateX(-3%); } }
@keyframes drawn-arrive { from { transform: translate(-45%, 16%) rotate(-9deg); } }
@keyframes drawn-parachute { from { transform: translateY(-22%) scale(0.2); opacity: 0; } 25% { opacity: 1; transform: translateY(-14%) rotate(9deg); } 65% { transform: translateY(-5%) rotate(-7deg); } }
@keyframes drawn-slip { from { transform: translateX(9%); } }
@keyframes drawn-trundle { 50% { transform: translateY(0.9%); } }
@keyframes drawn-dash { to { transform: translateX(-17.5%); } }
@keyframes drawn-roll { to { transform: rotate(360deg); } }
@keyframes drawn-open { from { transform: none; } }
@keyframes drawn-pop { from { transform: translateY(13%); opacity: 0; } 10% { opacity: 1; } }
@keyframes drawn-carry { from { transform: translateX(-13%); } 12.5%, 37.5%, 62.5%, 87.5% { translate: 0 -0.9%; } 25%, 50%, 75% { translate: 0 0.4%; } }
@keyframes drawn-march { from { transform: translateX(-13%); } 12.5%, 37.5%, 62.5%, 87.5% { translate: 0 0.6%; } 25%, 50%, 75% { translate: 0 -0.4%; } }
@keyframes drawn-ramp { from { transform: translate(-50%, -45%) rotate(4deg); opacity: 0; } 12% { opacity: 1; } 30% { transform: translate(-31%, -33%) rotate(38deg); } 66% { transform: translate(-9%, -9%) rotate(38deg); } }
@keyframes drawn-land { from { transform: translateY(-45%); opacity: 0; } 40% { opacity: 1; } }
@keyframes drawn-wiggle { 30% { transform: rotate(-4deg); } 70% { transform: rotate(4deg); } }
@keyframes drawn-swing { 25% { transform: rotate(1.8deg); } 75% { transform: rotate(-1.8deg); } }
</style>
