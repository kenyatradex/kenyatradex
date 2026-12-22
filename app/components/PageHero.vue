<script setup lang="ts">
/** The page's place in the journey: its colour, and its picture carried in a container hanging from the crane. */
defineProps<{
  hero?: {
    eyebrow?: string;
    heading?: string;
    lead?: string;
    paragraphs?: string[];
    items?: string[];
    actions?: Array<{ label: string; href: string; external?: boolean }>;
    image?: string;
    imageAlt?: string;
  };
  title?: string;
  byline?: string[];
}>();

const place = placeOf(useRoute().path);
</script>

<template>
  <section class="page-hero" :class="[place, { pictured: hero?.image }]">
    <div class="site-container layout">
      <div class="page-hero-copy">
        <p v-if="hero?.eyebrow" class="font-bold">{{ hero.eyebrow }}</p>
        <p v-if="byline?.length" class="mt-1 text-sm font-medium"><InlineText :text="byline.join(' · ')" /></p>
        <h1 class="page-hero-title mt-3">{{ hero?.heading || title }}</h1>
        <p v-if="hero?.lead" class="mt-5 max-w-[58ch] text-lg leading-normal font-medium">
          <InlineText :text="hero.lead" />
        </p>
        <p v-for="paragraph in hero?.paragraphs || []" :key="paragraph" class="mt-3 max-w-[62ch] text-sm font-medium">
          <InlineText :text="paragraph" />
        </p>
        <ul v-if="hero?.items?.length" class="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <li v-for="item in hero.items" :key="item"><InlineText :text="item" /></li>
        </ul>
        <div v-if="hero?.actions?.length" class="mt-7 flex flex-wrap gap-3">
          <a
            v-for="(action, index) in hero.actions"
            :key="action.href + action.label"
            class="button"
            :class="{ outline: index }"
            :href="action.href"
            :target="action.external ? '_blank' : undefined"
            :rel="action.external ? 'noopener' : undefined"
            >{{ action.label }}</a
          >
        </div>
        <slot />
      </div>
      <div v-if="hero?.image" class="hung">
        <div class="crate">
          <NuxtImg
            :src="hero.image"
            :alt="hero.imageAlt || ''"
            width="960"
            height="640"
            sizes="100vw lg:560px"
            fetchpriority="high"
          />
          <i aria-hidden="true"><b /><b /><b /><b /></i>
        </div>
      </div>
    </div>
    <i class="ground" aria-hidden="true" />
  </section>
</template>

<style scoped>
.page-hero {
  position: relative;
  margin-top: calc(var(--header-height) * -1);
  overflow: clip;
  padding-top: var(--header-height);
  background: var(--place);
  color: var(--color-ink);
}
.layout {
  display: grid;
  gap: 2.25rem;
  padding-block: clamp(1.75rem, 5vw, 4rem) clamp(2rem, 5vw, 4rem);
}
.ground {
  display: block;
  height: 1rem;
}
.sea .ground,
.sky .ground {
  background: linear-gradient(#2a3568 45%, var(--color-ink) 45%);
}
.customs .ground {
  background: repeating-linear-gradient(115deg, var(--color-ink) 0 1.4rem, #fff 1.4rem 2.8rem);
}
.road .ground {
  background: repeating-linear-gradient(90deg, var(--color-ink) 0 3rem, #fff 3rem 6rem);
}

.crate {
  --paint: #d3131d;
  --edge: #97090f;
  position: relative;
  border: solid var(--edge);
  border-width: 0.5rem 0.5rem 0.7rem;
  background: var(--paint);
}
.customs .crate {
  --paint: #24408f;
  --edge: #142a68;
}
.crate img {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
}
.crate > i {
  position: absolute;
  inset: -0.5rem -0.5rem -0.7rem;
}
.crate b {
  position: absolute;
  width: 1.5rem;
  height: 1.5rem;
  background: radial-gradient(ellipse 24% 32%, var(--color-ink) 96%, transparent) var(--paint);
}
.crate b:nth-child(odd) {
  left: 0;
}
.crate b:nth-child(even) {
  right: 0;
}
.crate b:nth-child(-n + 2) {
  top: 0;
}
.crate b:nth-child(n + 3) {
  bottom: 0;
}

@media (min-width: 64rem) {
  .pictured .layout {
    grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
    align-items: center;
    gap: 4.5rem;
    /* The cables stop at the crane's arm, below the menu. */
    clip-path: inset(0 -2rem);
  }
  .pictured::before {
    position: absolute;
    top: var(--header-height);
    right: 0;
    left: 0;
    height: 0.6rem;
    background: var(--color-ink);
    content: "";
  }
  .hung {
    position: relative;
  }
  .hung::before {
    position: absolute;
    right: 26%;
    bottom: 100%;
    left: 26%;
    height: 40rem;
    border: solid var(--color-ink);
    border-width: 0 4px;
    content: "";
  }
  .crate::before {
    position: absolute;
    right: -0.5rem;
    bottom: calc(100% + 0.5rem);
    left: -0.5rem;
    height: 0.8rem;
    background: linear-gradient(#fff 45%, #cfd4e2 45%);
    content: "";
  }
  .crate img {
    aspect-ratio: 4 / 3;
  }
}
@media (min-width: 64rem) and (prefers-reduced-motion: no-preference) {
  .hung {
    animation: lower 1.1s cubic-bezier(0.2, 0.7, 0.2, 1);
  }
}
@keyframes lower {
  from {
    transform: translateY(-2.5rem);
  }
}
</style>
