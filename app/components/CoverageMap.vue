<script setup lang="ts">
/**
 * Where he delivers, with the way there from Mombasa, as his overland page describes it. Tanzania has no line: he says the
 * Central Corridor starts at Dar es Salaam, not Mombasa. Outlines are Natural Earth's, public domain, drawn once into eastAfrica.json.
 */
import map from "~/data/eastAfrica.json";

const props = defineProps<{ id?: string; eyebrow?: string; title?: string; countries: string[] }>();

type Code = keyof typeof map.countries;
const CODES: Array<[RegExp, Code]> = [
  [/Kenya/, "KE"],
  [/Uganda/, "UG"],
  [/Rwanda/, "RW"],
  [/Burundi/, "BI"],
  [/DRC|Democratic Republic/, "CD"],
  [/South Sudan/, "SS"],
  [/Tanzania/, "TZ"],
];
const END: Record<Code, keyof typeof map.towns> = {
  KE: "nairobi",
  UG: "kampala",
  RW: "kigali",
  BI: "bujumbura",
  CD: "goma",
  SS: "juba",
  TZ: "dar",
};
const signs = computed(() =>
  props.countries.flatMap((text) => {
    const code = CODES.find(([name]) => name.test(text))?.[1];
    return code ? [{ text, code }] : [];
  }),
);

const picked = defineModel<Code>("picked", { default: "UG" });
const way = computed(() => (map.routes as Partial<Record<Code, string>>)[picked.value]);
const box = useTemplateRef("box");
const seen = ref(false);
onMounted(() => {
  const watcher = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return;
      seen.value = true;
      watcher.disconnect();
    },
    { threshold: 0.35 },
  );
  if (box.value) watcher.observe(box.value);
  onBeforeUnmount(() => watcher.disconnect());
});
</script>

<template>
  <section :id="id" class="coverage scroll-mt-20" :class="{ titled: title }">
    <div class="site-container inner">
      <div class="side">
        <p v-if="eyebrow" class="font-bold">{{ eyebrow }}</p>
        <h2 v-if="title" class="section-title mt-3">{{ title }}</h2>
        <div v-if="signs.length" class="signs">
          <button
            v-for="sign in signs"
            :key="sign.code"
            type="button"
            :aria-pressed="picked === sign.code"
            @click="picked = sign.code"
            @pointerenter="(e) => e.pointerType === 'mouse' && (picked = sign.code)"
          >
            {{ sign.text }}
          </button>
        </div>
        <slot />
      </div>
      <svg ref="box" class="map" :class="{ seen }" :viewBox="`0 0 ${map.size[0]} ${map.size[1]}`" aria-hidden="true">
        <path class="land" :d="map.land" />
        <path
          v-for="(shape, code) in map.countries"
          :key="code"
          class="country"
          :class="{ picked: picked === code }"
          :d="shape"
          @click="picked = code"
        />
        <!-- The land fades out behind the words. -->
        <defs>
          <linearGradient id="map-fade">
            <stop offset="0.45" stop-color="#9fd0ff" />
            <stop offset="1" stop-color="#9fd0ff" stop-opacity="0" />
          </linearGradient>
        </defs>
        <rect class="fade" x="-270" y="-70" width="430" :height="(map.size[1] ?? 0) + 140" fill="url(#map-fade)" />
        <path class="lake" :d="map.lake" />
        <path v-for="(route, code) in map.routes" :key="code" class="road" :d="route" />
        <g v-if="way" :key="`${picked}${seen}`" class="trip">
          <path class="way" :d="way" pathLength="1" />
          <path class="dashes" :d="way" />
          <g class="truck" :style="{ offsetPath: `path('${way}')` }">
            <rect x="-15" y="-7" width="22" height="14" rx="1.5" fill="#d3131d" stroke="#fff" stroke-width="2" />
            <rect x="9" y="-6" width="8" height="12" rx="2" fill="#fff" stroke="#0a1030" stroke-width="2" />
          </g>
        </g>
        <circle
          v-for="(spot, town) in map.towns"
          :key="town"
          class="town"
          :class="{ home: town === 'mombasa', end: town === END[picked] }"
          :cx="spot[0]"
          :cy="spot[1]"
          :r="town === 'mombasa' ? 10 : 6"
        />
      </svg>
    </div>
  </section>
</template>

<style scoped>
.coverage {
  overflow: clip;
  background: var(--sea);
  --sea: #9fd0ff;
  color: var(--color-ink);
}
.inner {
  display: grid;
  gap: 2rem;
  padding-block: clamp(3.5rem, 7vw, 6rem) 0;
}
.side {
  position: relative;
  z-index: 1;
}
.signs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}
.titled .signs {
  margin-top: 2.25rem;
}
.signs button {
  min-height: 3rem;
  border-radius: 0.5rem;
  padding: 0.7rem 1.1rem;
  background: #0b6f3a;
  box-shadow:
    inset 0 0 0 4px #0b6f3a,
    inset 0 0 0 6px white;
  color: white;
  font-family: var(--font-paint);
  font-size: clamp(1.3rem, 2.1vw, 1.75rem);
  font-weight: 900;
  font-stretch: 75%;
  line-height: 1.1;
  cursor: pointer;
  transition:
    background 0.2s,
    box-shadow 0.2s;
}
.signs button[aria-pressed="true"] {
  background: #c8121c;
  box-shadow:
    inset 0 0 0 4px #c8121c,
    inset 0 0 0 6px white;
}
.map {
  width: calc(100% + 2 * var(--site-gutter));
  max-height: 46rem;
  margin-inline: calc(var(--site-gutter) * -1);
  overflow: visible;
}
.land {
  fill: #f7dcae;
}
.country {
  fill: #fff6e2;
  stroke: #e0b878;
  stroke-width: 2;
  cursor: pointer;
  transition: fill 0.3s;
}
.country.picked {
  fill: #ffc21a;
}
.fade {
  display: none;
}
.lake {
  fill: var(--sea);
  stroke: var(--sea);
  stroke-linejoin: round;
  stroke-width: 4;
}
.road,
.way,
.dashes {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
  pointer-events: none;
}
.road {
  stroke: rgb(10 16 48 / 0.28);
  stroke-dasharray: 1 9;
  stroke-width: 4;
}
.way {
  stroke: #262b42;
  stroke-width: 13;
}
.dashes {
  stroke: white;
  stroke-dasharray: 8 10;
  stroke-linecap: butt;
  stroke-width: 1.8;
}
.truck {
  offset-distance: 100%;
  offset-rotate: auto;
}
.town {
  fill: white;
  stroke: var(--color-ink);
  stroke-width: 4;
}
.home {
  fill: #d3131d;
}
@media (prefers-reduced-motion: no-preference) {
  .way {
    stroke-dasharray: 1;
    stroke-dashoffset: 1;
  }
  .dashes,
  .truck {
    opacity: 0;
  }
  .seen .way {
    animation: draw 0.9s cubic-bezier(0.4, 0, 0.2, 1) forwards;
  }
  .seen .dashes {
    animation: show 0.3s 0.75s forwards;
  }
  .seen .truck {
    animation:
      show 0.15s 0.5s forwards,
      drive 2.6s 0.5s cubic-bezier(0.4, 0, 0.2, 1) backwards;
  }
}
@keyframes draw {
  to {
    stroke-dashoffset: 0;
  }
}
@keyframes show {
  to {
    opacity: 1;
  }
}
@keyframes drive {
  from {
    offset-distance: 0%;
  }
}
@media (min-width: 64rem) {
  .inner {
    grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
    align-items: center;
    padding: 0;
  }
  .side {
    padding-block: 5rem;
  }
  .map {
    width: 100%;
    margin: 0;
  }
  .fade {
    display: inline;
  }
}
</style>
