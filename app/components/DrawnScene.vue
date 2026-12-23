<script setup lang="ts">
/** A drawing in separate parts, so each can move. Drawn by art/render.mjs. `on` is set while it's on screen; without it, the finished picture. */
import drawn from "~/data/drawn.json";

type Picture = { v: string; box: number[]; size: number[] };
type Part = Picture & { name: string; on?: string; at?: number[]; pets?: number[][]; glad?: Picture };
const props = defineProps<{ name: keyof typeof drawn; eager?: boolean }>();
/** The big ones keep moving while they're on screen; the small ones tell their story once. */
const LOOPS = ["hero", "night", "shore", "gate", "sea", "sky", "desk", "highway", "drive", "depot", "kiosk", "crew", "lost", "butterfly"];
const scene = computed(() => drawn[props.name] as { ratio: number; parts: Part[] });
const parts = computed(() =>
  scene.value.parts.filter(({ on }) => !on).map((part) => ({ ...part, held: scene.value.parts.filter(({ on }) => on === part.name) })),
);
const place = ({ box: [x, y, w, h] }: Picture) => ({ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` });
const turn = ({ at }: Part) => (at ? { transformOrigin: `${at[0]}% ${at[1]}%` } : undefined);
const picture = (part: Picture, name: string) => ({
  src: `/images/drawn/${props.name}-${name}.webp?v=${part.v}`,
  width: part.size[0],
  height: part.size[1],
  loading: props.eager ? ("eager" as const) : ("lazy" as const),
});

const el = useTemplateRef("el");
const on = ref(false);
/** A small one that hasn't been seen yet holds its first frame, so its story doesn't begin with a jump. */
const waiting = ref(false);
/** Pointed at, it stirs: small moves that start and end at rest. Once the pointer leaves, each finishes the one it's in. */
const lively = ref(false);
const stirring = () => el.value?.getAnimations({ subtree: true }).filter((it) => it instanceof CSSAnimation && it.animationName.startsWith("live-")) || [];
let pointed = false;
async function stir(event: PointerEvent) {
  if (event.pointerType !== "mouse") return;
  pointed = true;
  if (lively.value) for (const it of stirring()) it.effect?.updateTiming({ iterations: Infinity });
  lively.value = true;
}
async function settle() {
  pointed = false;
  const last = stirring();
  for (const it of last) it.effect?.updateTiming({ iterations: (it.effect.getComputedTiming().currentIteration || 0) + 1 });
  await Promise.allSettled(last.map((it) => it.finished));
  if (!pointed) lively.value = false;
}
const { petted, loved, near } = usePetting(el, () => scene.value.parts, on);
defineExpose({ el, on, petted, loved });
onMounted(() => {
  const loops = LOOPS.includes(props.name);
  const watcher = new IntersectionObserver(([entry]) => (on.value = !!entry?.isIntersecting || (on.value && !loops)), { threshold: props.eager ? 0 : 0.45 });
  if (el.value) watcher.observe(el.value);
  onBeforeUnmount(() => watcher.disconnect());
  if (loops || props.name === "foot" || !el.value) return;
  waiting.value = el.value.getBoundingClientRect().top > innerHeight;
  const card = el.value.closest<HTMLElement>("li") || el.value;
  card.addEventListener("pointerenter", stir);
  card.addEventListener("pointerleave", settle);
  onBeforeUnmount(() => {
    card.removeEventListener("pointerenter", stir);
    card.removeEventListener("pointerleave", settle);
  });
});
</script>

<template>
  <div ref="el" class="scene" :class="[name, { on, waiting, lively, looping: LOOPS.includes(name) }]" :style="{ aspectRatio: scene.ratio }" aria-hidden="true">
    <div v-for="part in parts" :key="part.name" class="part" :class="part.name" :style="turn(part)">
      <img v-bind="picture(part, part.name)" alt="" :style="place(part)" />
      <img v-if="near && part.glad" v-bind="picture(part.glad, `${part.name}-glad`)" loading="eager" alt="" class="glad" :class="{ seen: petted === part.name }" :style="place(part.glad)" />
      <div v-for="held in part.held" :key="held.name" class="part" :class="held.name" :style="turn(held)">
        <img v-bind="picture(held, held.name)" alt="" :style="place(held)" />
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
:is(.wink, .squint, .glad) {
  opacity: 0;
}
.glad {
  transition: opacity 0.12s;
}
.glad.seen {
  opacity: 1;
}
/* Still: the first container on the hook and one truck waiting for it. HarbourScene.vue takes over from there. */
.hero .rope {
  transform: scaleY(0.58);
}
:is(.hero, .gate) :is(.truck-b, .wheel-b0, .wheel-b1, .wheel-b2) {
  visibility: hidden;
}
.looping .part {
  will-change: transform;
}
.clearing .arm {
  transform: rotate(-58deg);
}
.store .door {
  transform: scaleY(0.12);
}

@media (prefers-reduced-motion: no-preference) {
  /* The harbour keeps going gently for as long as it's on screen. */
  .looping .part {
    animation: var(--move, none) var(--for, 6s) var(--wait, 0s) ease-in-out infinite alternate paused;
  }
  .looping.on .part {
    animation-play-state: running;
  }
  .cloud-a { --move: drawn-drift; --for: 38s; }
  .cloud-b { --move: drawn-drift; --for: 52s; --far: -4%; }
  .cloud-c { --move: drawn-drift; --for: 30s; --far: 4%; }
  .hero .plane { --move: drawn-hover; --for: 4.5s; }
  .sea-back { --move: drawn-drift; --for: 7s; --far: 1.6%; }
  .sea-mid { --move: drawn-drift; --for: 6s; --far: -2.2%; }
  .sea-front { --move: drawn-drift; --for: 5s; --far: 2.4%; }
  .hippo { --move: drawn-float; --for: 2.9s; --wait: -1s; }
  .shore .wash { --move: drawn-lap; --for: 3.4s; }
  .shore .crab { --move: drawn-scuttle; --for: 9s; }
  .night .moon { --move: drawn-tilt; --for: 5s; }
  .night .beam { --move: drawn-sweep; --for: 7s; }
  .night .stars { --move: drawn-twinkle; --for: 2.4s; }
  .looping .wink { animation: drawn-wink 5.5s steps(1) infinite; }

  .hippo > .snout { animation: drawn-yawn 48s 9s ease-in-out infinite; }
  .hippo > .squint { animation: drawn-squint 48s 9s infinite; }

  .gulls { --move: drawn-hover; --for: 5s; }
  :is(.sea, .lost) .dhow { --move: drawn-drift; --for: 34s; --far: 9%; }
  .looping.sea .ship { --move: drawn-float; --for: 3.6s; }
  .lost .adrift { --move: drawn-list; --for: 3.2s; }
  .sky .sock { --move: drawn-tilt; --for: 1.6s; }
  .sky .jet { --move: drawn-idle; --for: 0.24s; }
  .looping .officer, .looping .captain, .kiosk .meerkat, .crew .meerkat { --move: drawn-breathe; --for: 2.2s; }
  .crew .panda { --move: drawn-tilt; --for: 2.6s; }
  .crew .giraffe, .kiosk :is(.giraffe, .lip) { --move: drawn-lean; --for: 4s; }
  .kiosk .page { --move: drawn-tilt; --for: 2.1s; }
  .kiosk .news { --move: drawn-breathe; --for: 1.4s; }
  .depot .lift { --move: drawn-fetch; --for: 6s; }
  .looping:is(.highway, .drive) .truck { --move: drawn-idle; --for: 0.2s; }
  .looping:is(.highway, .drive) [class*="wheel"] { animation: drawn-roll 0.9s linear infinite paused; }
  .highway .dashes, .drive .dashes { animation: drawn-lane 0.55s linear infinite paused; }
  .looping .pass-a { animation: drawn-pass 8.8s -3.8s linear infinite paused; }
  .looping .pass-b { animation: drawn-pass 26s -5s linear infinite paused; }
  .looping .pass-c { animation: drawn-pass 11.3s -8.8s linear infinite paused; }
  .sky .flyer { animation: drawn-climb 15s -3s linear infinite paused; }
  .sky .tug { animation: drawn-tow 22s -10s linear infinite paused; }
  .sea .dolphin { animation: drawn-leap 7s 1s ease-in-out infinite both paused; }
  .depot .ants { animation: drawn-tow 33.5s -16s linear infinite paused; }
  .desk .sheets { animation: drawn-belt 3.4s linear infinite paused; }
  .desk .press { animation: drawn-press 3.4s linear infinite paused; }
  .desk .fresh { animation: drawn-fresh 3.4s linear infinite paused; }
  .desk .lever { animation: drawn-pull 3.4s linear infinite paused; }
  .depot .meerkat { animation: drawn-peek 8s 2s ease-in-out infinite paused; }
  .looping.on :is(.pass-a, .pass-b, .pass-c, .flyer, .tug, .dolphin, .ants, .sheets, .press, .fresh, .lever, .dashes, .meerkat, [class*="wheel"]) { animation-play-state: running; }

  /* The small ones tell their story once, when they come into view, and stir when pointed at. */
  :is(.on, .waiting):not(.looping, .foot) .part {
    animation: var(--act, none) var(--for, 1s) var(--wait, 0s) var(--ease, cubic-bezier(0.3, 0.8, 0.3, 1)) var(--times, 1) both;
  }
  .waiting:not(.on, .looping, .foot) .part {
    animation-play-state: paused;
  }
  .on.lively:not(.looping, .foot) .part {
    animation:
      var(--act, none) var(--for, 1s) var(--wait, 0s) var(--ease, cubic-bezier(0.3, 0.8, 0.3, 1)) var(--times, 1) both,
      var(--live, none) var(--beat, 2.4s) ease-in-out infinite;
  }
  .customs .stamp { --live: live-thump; --beat: 1.7s; }
  .clearing .arm { --live: live-bar; --beat: 3s; }
  .ocean .ship { --live: live-rock; }
  .ocean .front { --live: live-slosh; }
  .air .plane { --live: live-soar; }
  .air .drop { --live: live-sway; }
  .air .cloud, .air .cloud-far { --live: live-slosh; }
  .road .truck { --live: live-bump; --beat: 0.36s; }
  .road .dashes { --live: live-lane; --beat: 0.7s; }
  .road [class*="wheel"] { --live: live-roll; --beat: 1.4s; }
  .store .meerkat { --live: live-peek; }
  .project .digger { --live: live-haul; --beat: 3.2s; }
  .project [class*="ant-"] { --live: live-haul; --beat: 3.2s; }
  .scene.car > .part:is(.car, .wheel-a, .wheel-b) { --live: live-hop; --beat: 1.3s; }
  .china .panda { --live: live-sway; }
  .china .lamps { --live: live-swing; }
  .china .parcels { --live: live-hop; }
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
/* From usePetting.ts. */
.heart {
  position: fixed;
  z-index: 70;
  width: 1.7rem;
  overflow: visible;
  fill: #ff7d5c;
  stroke: #2b1b3d;
  stroke-width: 2;
  stroke-linejoin: round;
  pointer-events: none;
}
/* The last truck drives in as the end of the page does. */
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .scene.foot {
      view-timeline: --end;
    }
    .foot > :is(.truck, .wheel-0, .wheel-1, .wheel-2) {
      animation: drawn-home linear both;
      animation-timeline: --end;
      animation-range: entry 0% exit 60%;
    }
    .foot [class*="wheel"] img {
      animation: drawn-roll 1.6s linear infinite;
    }
  }
}
@keyframes drawn-home { from { translate: -26% 0; } to { translate: 58% 0; } }
@keyframes drawn-list { from { transform: rotate(-3deg) translateY(0.6%); } to { transform: rotate(4deg) translateY(-1.4%); } }
@keyframes drawn-idle { to { transform: translateY(0.35%); } }
@keyframes drawn-breathe { to { transform: translateY(0.7%) scaleY(0.985); } }
@keyframes drawn-lean { from { transform: rotate(-0.8deg); } to { transform: rotate(1.4deg); } }
@keyframes drawn-fetch { 0%, 15% { transform: translateX(-7%); } 85%, 100% { transform: translateX(2%); } }
@keyframes drawn-lane { to { transform: translateX(-10%); } }
@keyframes drawn-pass { from { transform: translateX(62%); } to { transform: translateX(-98%); } }
@keyframes drawn-climb { from { transform: translate(-38%, 16%); } to { transform: translate(44%, -24%); } }
@keyframes drawn-tow { from { transform: translateX(-108%); } to { transform: translateX(100%); } }
@keyframes drawn-leap { 0%, 60% { transform: rotate(-78deg); } 100% { transform: rotate(78deg); } }
@keyframes drawn-belt { 0%, 46% { transform: none; } 100% { transform: translateX(20%); } }
@keyframes drawn-press { 0%, 10% { transform: none; } 22%, 28% { transform: translateY(11.5%); } 42%, 100% { transform: none; } }
@keyframes drawn-fresh { 0%, 23% { opacity: 0; } 24%, 100% { opacity: 1; } }
@keyframes drawn-pull { 0%, 6% { transform: none; } 20%, 30% { transform: rotate(-26deg); } 46%, 100% { transform: none; } }
@keyframes drawn-peek { 0%, 60%, 100% { transform: none; } 70%, 84% { transform: translateY(17%); } }
@keyframes drawn-drift { to { transform: translateX(var(--far, 5%)); } }
@keyframes drawn-hover { from { transform: translate(-0.6%, 0.8%) rotate(1deg); } to { transform: translate(0.8%, -0.8%) rotate(-2deg); } }
@keyframes drawn-float { from { transform: translateY(-0.5%) rotate(-0.7deg); } to { transform: translateY(0.9%) rotate(0.8deg); } }
@keyframes drawn-lap { from { transform: translateY(5%); } to { transform: translateY(-7%); } }
@keyframes drawn-scuttle { 0%, 20% { transform: none; } 24%, 32% { transform: translate(1.2%, -4%); } 28%, 36% { transform: translate(2.4%, 0); } 40%, 60% { transform: translateX(3.4%); } 64% { transform: translate(4.6%, -4%); } 68%, 100% { transform: translateX(6%); } }
@keyframes drawn-yawn { 0%, 8.5%, 100% { transform: none; } 2.5% { transform: rotate(-24deg); } 3.9% { transform: rotate(-31deg); } 5.7% { transform: rotate(-29deg); } 7.1% { transform: rotate(3deg) scaleY(0.96); } }
@keyframes drawn-squint { 0%, 1%, 8.2%, 100% { opacity: 0; } 1.8%, 7.1% { opacity: 1; } }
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
@keyframes live-thump { 0%, 10%, 90%, 100% { translate: none; } 25% { translate: 0 -4%; } 45%, 55% { translate: 0 17%; } }
@keyframes live-bar { 0%, 5%, 95%, 100% { rotate: 0deg; } 42%, 58% { rotate: 50deg; } }
@keyframes live-rock { 0%, 100% { transform: none; } 25% { transform: rotate(-3deg) translateY(2%); } 75% { transform: rotate(3deg) translateY(-1%); } }
@keyframes live-slosh { 0%, 100% { translate: none; } 50% { translate: -3% 0; } }
@keyframes live-soar { 0%, 100% { translate: none; rotate: 0deg; } 35% { translate: 2% -6%; rotate: -5deg; } 70% { translate: 1% 2%; rotate: 2deg; } }
@keyframes live-sway { 0%, 50%, 100% { rotate: 0deg; } 25% { rotate: -7deg; } 75% { rotate: 7deg; } }
@keyframes live-swing { 0%, 50%, 100% { rotate: 0deg; } 25% { rotate: 1.8deg; } 75% { rotate: -1.8deg; } }
@keyframes live-bump { 0%, 100% { translate: none; } 50% { translate: 0 0.9%; } }
@keyframes live-lane { to { translate: -17.5% 0; } }
@keyframes live-roll { to { rotate: 360deg; } }
@keyframes live-peek { 0%, 12%, 88%, 100% { translate: none; } 35%, 45% { translate: 0 11%; } 62% { translate: 0 -2%; } }
@keyframes live-haul { 0%, 100% { translate: none; } 12% { translate: -1.5% -0.9%; } 25% { translate: -3% 0; } 38% { translate: -4% -0.9%; } 50% { translate: -4.5% 0; } 62% { translate: -3.5% -0.9%; } 75% { translate: -2% 0; } 88% { translate: -0.8% -0.9%; } }
@keyframes live-hop { 0%, 40%, 100% { translate: none; } 20% { translate: 0 -4%; } 55% { translate: 0 -1.4%; } 70% { translate: none; } }
@keyframes drawn-swing { 25% { transform: rotate(1.8deg); } 75% { transform: rotate(-1.8deg); } }
</style>
