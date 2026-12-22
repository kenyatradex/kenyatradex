<script setup lang="ts">
/**
 * One container's journey: off the ship, through customs, onto a truck inland. The container stays put and the world moves
 * past it, and once it's on the truck they drive off together in 3D (scenes/highway.ts). By default the three places are stacked and simply scroll by underneath (phones, reduced motion, no script); on
 * wide screens they sit side by side and scrolling slides them past.
 */
type Action = { label: string; href: string; external?: boolean };
const props = defineProps<{
  hero: { eyebrow?: string; heading?: string; items?: string[]; actions?: Action[] };
  marks?: string[];
  stamp?: { label: string; number: string };
}>();

const action = (match: string) => props.hero.actions?.filter(({ href }) => href.includes(match)).slice(0, 1) || [];
const places = computed(() =>
  [
    { id: "ship", icon: "lucide:ship", actions: [...action("freight%20quote%20for"), ...action("Track%20BL")] },
    { id: "customs", icon: "lucide:stamp", actions: action("duty-calculator") },
    { id: "road", icon: "lucide:truck", actions: action("Kampala") },
  ].map((place, index) => {
    const [, title = "", text = ""] = props.hero.items?.[index]?.match(/^\*\*(.+?)\*\*\s*(.*)$/) || [];
    return { ...place, title, text };
  }),
);

const track = ref<HTMLElement | null>(null);
const at = ref(0);
const place = computed(() => (at.value < 0.3 ? 0 : at.value < 0.75 ? 1 : 2));

/** The drawn journey takes this much of the scroll when the 3D drive follows it: 170 of 260 (see `height` below). */
const DRAWN = 170 / 260;
const PINNED =
  "(min-width: 64rem) and (min-aspect-ratio: 1) and (prefers-reduced-motion: no-preference) and (scripting: enabled)";
const canvas = shallowRef<HTMLCanvasElement | null>(null);
/** The 3D scene is ready and the page has made room for it. */
const extended = ref(false);
const driving = ref(false);
const paused = ref(false);
let highway: { setSwing(value: number): void; setDriving(value: boolean): void; dispose(): void } | undefined;
let left = false;

const smooth = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

let goal = 0;
let now = 0;
let frame = 0;
let last = 0;
function draw(time: number) {
  const dt = Math.min(0.05, (time - last) / 1000);
  last = time;
  const before = now;
  now = goal + (now - goal) * Math.exp(-9 * dt);
  if (Math.abs(goal - now) < 0.0004) now = goal;
  const style = track.value?.style;
  if (style) {
    // The load hangs back a little while the world is moving, and settles when it stops.
    const speed = dt ? (now - before) / dt : 0;
    style.setProperty("--along", String(smooth(0.1, 0.44, now) + smooth(0.56, 0.86, now)));
    style.setProperty("--lift", String(smooth(0, 0.12, now) - smooth(0.84, 0.96, now)));
    style.setProperty("--turn", String(1 - smooth(0.05, 0.4, now) * 0.6 - smooth(0.6, 0.92, now) * 0.4));
    style.setProperty("--swing", String(Math.max(-1, Math.min(1, speed)) * (1 - smooth(0.84, 0.95, now))));
    style.setProperty("--free", String(smooth(0.965, 1, now)));
  }
  frame = now === goal ? 0 : requestAnimationFrame(draw);
  if (!frame) style?.setProperty("--swing", "0");
}

const { go, follow } = useTrack(track, (value) => {
  const drawn = extended.value ? Math.min(1, value / DRAWN) : value;
  at.value = drawn;
  goal = drawn;
  driving.value = extended.value && drawn === 1;
  highway?.setSwing(extended.value ? smooth(DRAWN + 0.03, 1, value) : 0);
  if (highway && !extended.value && value < 0.7) extend();
  if (frame) return;
  last = performance.now();
  frame = requestAnimationFrame(draw);
});
const goTo = (index: number) => go(extended.value ? [0, DRAWN / 2, 1][index]! : index / 2);

/** Adds the scroll for the drive below what's on screen, so nothing in view moves. */
async function extend() {
  extended.value = true;
  await nextTick();
  follow();
}

watch(paused, (value) => highway?.setDriving(!value));

const ready = ref(false);
onMounted(async () => {
  ready.value = true;
  // Real 3D is for wide screens with a mouse. Everyone else keeps the drawing and never downloads three.js.
  if (!matchMedia(`${PINNED} and (hover: hover) and (pointer: fine)`).matches) return;
  try {
    // The page first: this can wait for a quiet moment.
    await new Promise<void>((done) => {
      if ("requestIdleCallback" in window) requestIdleCallback(() => done(), { timeout: 2500 });
      else setTimeout(done, 400);
    });
    const { createHighway } = await import("~/scenes/highway");
    const box = track.value?.querySelector<HTMLElement>(".load");
    if (left || !canvas.value || !box) return;
    const made = await createHighway(
      canvas.value,
      {
        heading: props.hero.heading || "",
        marks: props.marks || [],
        stamp: props.stamp,
        signs: places.value[2]!.text.split(/,\s*|\s+and\s+/),
      },
      () => ({
        left: box.offsetLeft,
        ground: box.offsetTop + box.offsetHeight,
        high: box.offsetHeight,
        eye: innerWidth * 0.46,
        perspective: 1900,
      }),
    );
    if (left) return made.dispose();
    highway = made;
    follow();
  } catch {
    // No WebGL: the drawing stays.
  }
});
onBeforeUnmount(() => {
  left = true;
  cancelAnimationFrame(frame);
  highway?.dispose();
});
</script>

<template>
  <section
    ref="track"
    class="opening"
    :class="{ ready, extended, driving }"
    :style="ready ? { '--stamp': at > 0.36 ? 1 : 0 } : undefined"
    :data-place="place"
  >
    <div class="stage">
      <div class="rail">
        <div class="hoist">
          <i class="boom" aria-hidden="true" />
          <div class="load">
            <i class="spreader" aria-hidden="true"><b /><b /></i>
            <HomeContainer class="box" :heading="hero.heading" :marks="marks" :stamp="stamp" />
          </div>
        </div>
      </div>

      <div class="world">
        <div v-for="(spot, index) in places" :key="spot.id" class="place" :class="spot.id">
          <HomeScenery :of="spot.id" :moving="index === 2 && place === 2" />
          <canvas
            v-if="spot.id === 'road'"
            :ref="(element) => (canvas = element as HTMLCanvasElement | null)"
            class="highway"
            aria-hidden="true"
          />
          <div class="words" @focusin="ready && goTo(index)">
            <div>
              <p v-if="index === 0" class="where">{{ hero.eyebrow }}</p>
              <p class="title">{{ spot.title }}</p>
              <p class="text">{{ spot.text }}</p>
            </div>
            <p class="actions">
              <a
                v-for="link in spot.actions"
                :key="link.href"
                :href="link.href"
                :target="link.external ? '_blank' : undefined"
                :rel="link.external ? 'noopener' : undefined"
                >{{ link.label }}</a
              >
            </p>
          </div>
        </div>
      </div>

      <div class="stops">
        <button
          v-for="(spot, index) in places"
          :key="spot.id"
          type="button"
          :aria-label="spot.title"
          :aria-current="place === index ? 'step' : undefined"
          @click="goTo(index)"
        >
          <Icon :name="spot.icon" aria-hidden="true" />
        </button>
        <button v-if="driving" type="button" :aria-label="paused ? 'Play' : 'Pause'" @click="paused = !paused">
          <Icon :name="paused ? 'lucide:play' : 'lucide:pause'" aria-hidden="true" />
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.opening {
  --ink: #0a1030;
  /** One screen. Never so short that the words don't fit. */
  --tall: max(100svh, 42rem);
  /** Where the container's feet are when it's down. */
  --ground: min(var(--tall) * 0.6, var(--tall) - 18.5rem);
  --box-height: calc(var(--ground) - 7.5rem);
  --box-width: min(86vw, var(--box-height) * 1.12);
  position: relative;
  margin-top: calc(var(--header-height) * -1);
  color: var(--ink);
}

@media (scripting: enabled) {
  .opening:not(.ready) {
    --stamp: 0;
  }
}

.rail {
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
}
.hoist {
  position: sticky;
  top: 0;
  height: var(--tall);
  overflow: clip;
}
/* The crane's arm, just under the menu. */
.boom {
  position: absolute;
  top: var(--header-height);
  right: 0;
  left: 0;
  height: 0.6rem;
  background: var(--ink);
}
.load {
  position: absolute;
  top: calc(var(--ground) - var(--box-height));
  left: calc(50% - var(--box-width) / 2);
  width: var(--box-width);
  height: var(--box-height);
}
.box {
  pointer-events: auto;
}

/* The crane's yellow frame, holding on by the corners. */
.spreader {
  position: absolute;
  right: 0;
  bottom: 100%;
  left: 0;
  height: 0.9rem;
  background: linear-gradient(#ffcf3f 45%, #d98f00 45%);
}
.spreader b {
  position: absolute;
  bottom: 100%;
  width: 5px;
  /* Up to the arm, and no further: they'd cross the menu's words. */
  height: calc(var(--ground) - var(--box-height) - 0.9rem - var(--header-height) - 0.3rem);
  background: var(--ink);
}
.spreader b:first-child {
  left: 42%;
}
.spreader b:last-child {
  left: 57%;
}

.place {
  position: relative;
  height: var(--tall);
  overflow: clip;
}
.ship {
  background: #58cdc6;
}
.customs {
  background: #ffc21a;
}
.road {
  background: #ffdcb0;
}

.words {
  position: absolute;
  top: calc(var(--ground) + 2.2rem);
  right: 7vw;
  bottom: 1.25rem;
  left: 7vw;
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
}
.ship .words,
.road .words {
  color: white;
}
.road .words {
  top: calc(var(--ground) + 6.2rem);
}
.words p {
  margin: 0;
}
.where {
  margin-bottom: 0.4rem !important;
  font-size: 0.95rem;
  font-weight: 700;
}
.title {
  font-family: Anybody, Impact, sans-serif;
  font-size: clamp(1.75rem, 7.4vw, 2.6rem);
  font-weight: 900;
  font-stretch: 75%;
  letter-spacing: -0.01em;
  line-height: 1;
}
.text {
  max-width: 34rem;
  margin-top: 0.5rem !important;
  font-size: 1.0625rem;
  font-weight: 500;
  line-height: 1.4;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
}
.actions a {
  display: inline-flex;
  align-items: center;
  min-height: 3rem;
  border-radius: 0.5rem;
  padding: 0 1.15rem;
  background: var(--ink);
  color: white;
  font-weight: 800;
  text-decoration: none;
}
.ship .actions a:first-child {
  background: #ffc21a;
  color: var(--ink);
}
.ship .actions a:nth-child(n + 2) {
  box-shadow: inset 0 0 0 2px white;
}
.road .actions a {
  background: #0b6f3a;
  box-shadow:
    inset 0 0 0 3px #0b6f3a,
    inset 0 0 0 5px white;
}
.actions a:hover {
  text-decoration: underline;
  text-underline-offset: 0.25em;
}
:is(.actions a, .stops button):focus-visible {
  outline: 3px solid white;
  outline-offset: 2px;
  box-shadow: 0 0 0 6px var(--ink);
}

.stops,
.highway {
  display: none;
}

/* Wide but not pinned: tablets on their side, reduced motion, no script. */
@media (min-width: 48rem) and (min-aspect-ratio: 1) {
  .opening {
    --tall: max(100svh, 36rem);
    --ground: calc(var(--tall) * 0.66);
    --box-height: min(var(--ground) - 8.5rem, 28vw);
    --box-width: calc(var(--box-height) * 2.36);
  }
  .load {
    left: 8vw;
  }
  .spreader b:first-child {
    left: 42%;
  }
  .spreader b:last-child {
    left: 56%;
  }
  .words {
    top: calc(var(--ground) + 3.4rem);
    right: 8vw;
    left: 8vw;
    flex-direction: row;
    justify-content: space-between;
    gap: 3rem;
  }
  .road .words {
    top: calc(var(--ground) + var(--box-height) * 0.29 + 2rem);
  }
  .title {
    font-size: clamp(2rem, 3.3vw, 3.4rem);
  }
  .actions {
    align-content: flex-start;
    justify-content: flex-end;
    padding-top: 0.3rem;
  }
}

@media (min-width: 64rem) and (min-aspect-ratio: 1) and (prefers-reduced-motion: no-preference) and (scripting: enabled) {
  .opening {
    height: 270vh;
    /** As far as it can go without meeting the arm. */
    --rise: clamp(0.75rem, var(--ground) - var(--box-height) - var(--header-height) - 3.6rem, 7.5svh);
  }
  .opening.extended {
    height: 360vh;
  }
  .highway {
    position: absolute;
    inset: 0;
    display: block;
    width: 100%;
    height: 100%;
    opacity: 0;
    transition: opacity 0.35s;
  }
  .driving .highway {
    opacity: 1;
  }
  /* The drawn container steps aside once the 3D one is over it. */
  .load {
    transition: opacity 0.2s;
  }
  .driving .load {
    opacity: 0;
    transition-delay: 0.3s;
  }
  .stage {
    position: sticky;
    top: 0;
    height: var(--tall);
    overflow: clip;
  }
  .hoist {
    height: 100%;
    /* The eye is level with the deck, so the container's feet stay flat as it turns. */
    perspective: 1900px;
    perspective-origin: calc(46vw + var(--turn, 1) * 48vw) var(--ground);
  }
  .load {
    transform: translateY(calc(var(--lift, 0) * var(--rise) * -1)) rotateZ(calc(var(--swing, 0) * 3.2deg))
      rotateY(calc(var(--turn, 1) * -13deg));
    transform-origin: 50% -60svh;
    transform-style: preserve-3d;
  }
  .spreader {
    opacity: calc(1 - var(--free, 0));
    transform: translateY(calc(var(--free, 0) * -4rem));
  }
  .boom {
    opacity: calc(1 - var(--free, 0));
  }
  .world {
    display: flex;
    width: 300%;
    height: 100%;
    transform: translateX(calc(var(--along, 0) * -100% / 3));
    will-change: transform;
  }
  .place {
    flex: 1;
  }
  .stops {
    position: absolute;
    right: max(8vw, 12rem);
    bottom: 1.1rem;
    z-index: 3;
    display: flex;
    gap: 0.35rem;
    border-radius: 999px;
    padding: 0.35rem;
    background: white;
  }
  .stops button {
    display: grid;
    place-items: center;
    width: 2.75rem;
    height: 2.75rem;
    border-radius: 999px;
    color: var(--ink);
    font-size: 1.25rem;
    cursor: pointer;
    transition: background 0.2s;
  }
  .stops button:hover {
    background: #e6e8ef;
  }
  .stops button[aria-current] {
    background: var(--ink);
    color: white;
  }
}

/* A phone on its side: the words go beside the container instead of under it. */
@media (min-aspect-ratio: 1) and (max-height: 33rem) and (max-width: 63.99rem) {
  .opening {
    --tall: max(100svh, 22rem);
    --ground: calc(var(--tall) * 0.86);
    --box-width: 40vw;
    --box-height: calc(var(--box-width) / 2.36);
  }
  .load {
    left: 4vw;
  }
  .words,
  .road .words {
    top: calc(var(--header-height) + 1.3rem);
    right: 4vw;
    left: 56vw;
    flex-direction: column;
    justify-content: flex-start;
    gap: 0.8rem;
  }
  .ship .words,
  .road .words {
    color: var(--ink);
  }
  .title {
    font-size: 1.6rem;
  }
  .actions {
    justify-content: flex-start;
    padding: 0;
  }
  .ship .actions a:nth-child(n + 2) {
    box-shadow: none;
  }
}
</style>
