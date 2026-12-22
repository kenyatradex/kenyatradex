<script setup lang="ts">
/** The page's place on the way: its colour, its ground, and its picture carried by the scene that belongs there. */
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
const { data: site } = await useAsyncData("site:settings:footer", () =>
  queryCollection("site").where("slug", "=", "settings").first(),
);
const stamp = computed(() => {
  const [label, number] = (
    site.value?.credentials?.find((line: string) => line.startsWith("Customs License")) || ""
  ).split(": ");
  return label && number ? { label, number } : undefined;
});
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
      <HeroScene v-if="hero?.image" class="hero-scene" :of="place" :stamp="stamp">
        <NuxtImg
          :src="hero.image"
          :alt="hero.imageAlt || ''"
          width="960"
          height="640"
          sizes="100vw lg:560px"
          fetchpriority="high"
        />
      </HeroScene>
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
.sea .ground {
  position: relative;
  height: 2.5rem;
  margin-top: -2px;
  background: #128f98;
}
.sky .ground {
  height: 0;
}
.customs .ground {
  background: var(--color-ink);
}
.port .ground {
  background: repeating-linear-gradient(115deg, var(--color-ink) 0 1.4rem, #fff 1.4rem 2.8rem);
}
.road .ground {
  height: 4.5rem;
  border-top: 0.6rem solid;
  border-image: repeating-linear-gradient(90deg, var(--color-ink) 0 3rem, #fff 3rem 6rem) 10;
  background: repeating-linear-gradient(90deg, #fff 0 4rem, transparent 4rem 9rem) 0 58% / 100% 5px no-repeat #262b42;
}
.store .ground {
  height: 1.6rem;
  background: linear-gradient(#59617e 35%, var(--color-ink) 35%);
}
/* The ship, the truck and the warehouse stand on the ground; the rest hang or lie in the middle. */
:is(.sea, .road, .store).pictured .layout {
  padding-bottom: 0;
}
.road .hero-scene {
  margin-bottom: -1.5rem;
  z-index: 1;
}

@media (min-width: 64rem) {
  .pictured .layout {
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
    align-items: center;
    gap: 4rem;
  }
  :is(.sea, .road, .store) .hero-scene {
    align-self: end;
  }
  :is(.sea, .road, .store).pictured .page-hero-copy {
    padding-bottom: clamp(2rem, 5vw, 4rem);
  }
  .port.pictured .layout {
    /* The cables stop at the crane's arm, below the menu. */
    clip-path: inset(0 -2rem);
  }
  .port.pictured::before {
    position: absolute;
    top: var(--header-height);
    right: 0;
    left: 0;
    height: 0.6rem;
    background: var(--color-ink);
    content: "";
  }
}
</style>
