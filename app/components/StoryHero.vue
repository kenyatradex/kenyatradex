<script setup lang="ts">
/** How every page but the homepage opens: its words over the place it belongs to, then the introduction with his photo pinned beside it. */
const props = defineProps<{
  hero?: {
    eyebrow?: string;
    heading?: string;
    lead?: string;
    paragraphs?: string[];
    items?: string[];
    actions?: Link[];
    image?: string;
    imageAlt?: string;
  };
  title?: string;
  byline?: string[];
  facts?: string[];
}>();
const place = placeOf(useRoute().path);
const out = (link: Link) => (link.external ? { target: "_blank", rel: "noopener" } : {});
const more = computed(() => props.hero?.paragraphs?.length || props.hero?.items?.length || props.facts?.length);
</script>

<template>
  <div>
    <section class="front wavy-end" :class="[`at-${place}`, { long: (hero?.heading || title || '').length > 58 }]">
      <div class="site-container words">
        <p v-if="hero?.eyebrow" class="eyebrow">{{ hero.eyebrow }}</p>
        <h1>{{ hero?.heading || title }}</h1>
        <p v-if="byline?.length" class="byline"><InlineText :text="byline.join(' · ')" /></p>
        <p v-if="hero?.actions?.length || $slots.default" class="actions">
          <a v-for="(link, index) in hero?.actions" :key="link.href + link.label" class="inked" :class="{ plain: index }" :href="link.href" v-bind="out(link)">{{ link.label }}</a>
          <slot />
        </p>
      </div>
      <div class="view"><GateScene v-if="place === 'gate'" /><DrawnScene v-else :name="place" eager /></div>
    </section>

    <section v-if="hero?.lead || hero?.image || more" class="site-container intro" :class="{ pinned: hero?.image }">
      <div>
        <p v-if="hero?.lead" class="lead"><InlineText :text="hero.lead" /></p>
        <p v-for="line in hero?.paragraphs || []" :key="line" class="small"><InlineText :text="line" /></p>
        <ul v-if="hero?.items?.length" class="items">
          <li v-for="item in hero.items" :key="item"><InlineText :text="item" /></li>
        </ul>
        <ul v-if="facts?.length" class="stamps">
          <li v-for="fact in facts" :key="fact"><InlineText :text="fact" /></li>
        </ul>
        <slot name="intro" />
      </div>
      <figure v-if="hero?.image" class="print">
        <NuxtImg :src="hero.image" :alt="hero.imageAlt || ''" width="960" height="640" sizes="90vw lg:480px" loading="lazy" />
      </figure>
    </section>
  </div>
</template>

<style scoped>
.front {
  --focus: 0.5;
  position: relative;
  margin-top: calc(var(--header-height) * -1);
  overflow: hidden;
  background: linear-gradient(in oklch, #bfe9ee, #fff0cf 55%, #ffd3b0 80%);
}
.at-sea {
  --focus: 0.6;
  background: linear-gradient(in oklch, #b9e4f2, #e6f6ee 45%, #ffe9c4 72%);
}
.at-sky {
  --focus: 0.52;
  background: linear-gradient(in oklch, #a9d8f5, #dff1f5 45%, #ffdcc0 78%);
}
.at-desk {
  --focus: 0.55;
  background: linear-gradient(in oklch, #ffe3a6, #fff1d3 45%, #ffcfb8 80%);
}
.at-drive,
.at-highway {
  --focus: 0.53;
  background: linear-gradient(in oklch, #ffd3c2, #ffe9c8 50%, #ffdba0 80%);
}
.at-depot {
  --focus: 0.62;
  background: linear-gradient(in oklch, #c4eadb, #fff2d2 50%, #ffdcb4 80%);
}
.at-kiosk {
  --focus: 0.6;
  background: linear-gradient(in oklch, #d9d3f3, #ffe9dc 50%, #ffdcb4 80%);
}
.at-crew {
  --focus: 0.62;
}
.words {
  position: relative;
  z-index: 1;
  padding-top: calc(var(--header-height) + clamp(3.5rem, 5.6vw, 7rem));
}
h1 {
  max-width: 15em;
  font-size: clamp(2.1rem, 3.7vw, 4.2rem);
  line-height: 1.06;
}
.byline {
  margin-top: 1rem;
  font-weight: 600;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin-top: 1.8rem;
}
.view {
  width: 210vw;
  margin: 1rem 0 0 calc(50vw - var(--focus) * 210vw);
}
@media (min-width: 48rem) {
  /* The words and the whole scene fit in the window. The scene is as wide as the window unless that makes it too tall:
     then it keeps to the right and its ground goes on to the left. The words may overlap the top quarter of it, which is sky. */
  .front {
    --wide: max(64rem, 72vw, min(100vw, 162svh));
    min-height: min(100svh + var(--wide) * 0.02, 66vw);
  }
  .words {
    padding-top: calc(var(--header-height) + clamp(2rem, min(5.6vw, 6.5svh), 7rem));
    padding-bottom: calc(var(--wide) * 0.287);
  }
  h1 {
    max-width: 18em;
    font-size: clamp(2.1rem, min(3.7vw, 6.2svh), 4.2rem);
  }
  .view {
    position: absolute;
    bottom: 0;
    left: 0;
    width: var(--wide);
    margin: 0;
  }
}
@media (min-width: 64rem) {
  .view {
    right: 0;
    left: auto;
  }
}

.intro {
  display: grid;
  gap: 2.5rem;
  padding-block: clamp(3rem, 6vw, 5.5rem);
}
.items {
  display: grid;
  gap: 0.5rem;
  margin-top: 1.2rem;
}
.stamps {
  margin-top: 1.8rem;
}
@media (min-width: 64rem) {
  .pinned {
    grid-template-columns: 1.5fr 1fr;
    align-items: center;
    gap: 5rem;
  }
}
</style>
