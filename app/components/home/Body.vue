<script setup lang="ts">
import type { PagesCollectionItem } from "@nuxt/content";

/** The rest of the homepage: each of his sections gets the full width and a colour of its own, in the order he wrote them. */
const props = defineProps<{ page: PagesCollectionItem }>();
type Block = NonNullable<PagesCollectionItem["blocks"]>[number];

const blocks = computed(() => props.page.blocks || []);
const contactAt = computed(() => blocks.value.findIndex((block) => block.id === "contact"));

/** A block without a title belongs to the one before it. */
const bands = computed(() => {
  const out: Block[][] = [];
  for (const block of [...(props.page.heroBlocks || []), ...blocks.value.slice(0, contactAt.value)]) {
    if (block.title || !out.length) out.push([block]);
    else out.at(-1)!.push(block);
  }
  return out;
});
const COLOURS = ["paper", "navy", "paper", "sea", "sky", "paper", "store", "paper"];
</script>

<template>
  <div>
    <template v-for="(band, index) in bands" :key="index">
      <CoverageMap v-if="band[0]?.id === 'coverage'" :id="band[0].id" :eyebrow="band[0].eyebrow" :title="band[0].title" :countries="band[0].paragraphs || []" />
      <section v-else class="band" :class="[COLOURS[index % COLOURS.length], { deck: band[0]?.id === 'services' }]">
        <div class="site-container"><ContentBlocks wide :blocks="band" /></div>
      </section>
    </template>
    <section class="band customs">
      <div class="site-container grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <div><ContentBlocks :blocks="blocks.slice(contactAt)" /></div>
        <div id="quote-form" class="scroll-mt-28"><QuoteForm v-if="page.form" v-bind="page.form" class="sheet" /></div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.band {
  padding-block: clamp(3.5rem, 8vw, 6.5rem);
  background: var(--place);
  color: var(--color-ink);
}
.paper {
  --place: var(--color-background);
}
.navy {
  --place: var(--color-ink);
  color: white;
}
.band:not(.paper) :deep(.content-text) {
  color: inherit;
}
/* The services stand on the ship's deck. */
.deck {
  border-bottom: 1.2rem solid var(--color-ink);
}
</style>
