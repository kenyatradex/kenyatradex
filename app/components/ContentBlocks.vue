<script setup lang="ts">
/** A plain run of his blocks. StoryBlocks.vue draws the big sections and leaves the rest to this. */
defineProps<{ blocks: Block[]; wide?: boolean }>();

const isLocal = (href: string) => href.startsWith("/") && !href.startsWith("/downloads/");
const isBig = (block: Block) => block.title && (block.level || 2) < 3;

const facts = (block: Block) => {
  const found = (block.paragraphs || []).filter(isFact);
  return found.length > (block.title ? 5 : 2) ? found : [];
};
const paragraphs = (block: Block) => {
  const short = facts(block);
  return (block.paragraphs || []).filter((text) => !short.includes(text));
};
</script>

<template>
  <div>
  <section
    v-for="(block, index) in blocks"
    :id="block.id"
    :key="`${index}-${block.title || ''}`"
    class="content-flow scroll-mt-28"
    :class="isBig(block) ? 'mt-14 first:mt-0 lg:mt-20' : 'mt-7 first:mt-0'"
  >
    <p v-if="block.eyebrow" class="eyebrow">{{ block.eyebrow }}</p>
    <component
      :is="`h${block.level || 2}`"
      v-if="block.title"
      :class="isBig(block) ? 'section-title' : undefined"
      ><InlineText :text="block.title"
    /></component>
    <p v-if="block.body" class="content-text"><InlineText :text="block.body" /></p>
    <div v-if="facts(block).length" class="stamps">
      <p v-for="fact in facts(block)" :key="fact"><InlineText :text="fact" /></p>
    </div>
    <template v-for="paragraph in paragraphs(block)" :key="paragraph">
      <LinkRow v-if="isLinkRow(paragraph)" :text="paragraph" />
      <p v-else class="content-text"><InlineText :text="paragraph" /></p>
    </template>
    <NuxtImg
      v-if="block.image"
      :src="block.image"
      :alt="block.imageAlt || ''"
      loading="lazy"
      class="max-h-20 w-auto max-w-full"
    />
    <div v-if="block.table" class="overflow-x-auto" tabindex="0" role="group" :aria-label="block.title">
      <table class="content-table">
        <thead>
          <tr>
            <th v-for="cell in block.table.head" :key="cell" scope="col"><InlineText :text="cell" /></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, r) in block.table.rows" :key="r">
            <td v-for="(cell, c) in row" :key="c"><InlineText :text="cell" /></td>
          </tr>
        </tbody>
      </table>
    </div>
    <component
      :is="block.ordered ? 'ol' : 'ul'"
      v-if="block.items?.length"
      class="list content-text"
      :class="isRoad(block) ? 'route' : isTerms(block.items) ? 'terms' : 'ticks'"
    >
      <template v-if="!isRoad(block) && isTerms(block.items)">
        <li v-for="term in terms(block.items)" :key="term.name"><strong>{{ term.name }}</strong> <InlineText :text="term.text" /></li>
      </template>
      <template v-else><li v-for="item in block.items" :key="item"><InlineText :text="item" /></li></template>
    </component>
    <ol v-if="block.steps?.length" class="list route content-text">
      <li v-for="step in block.steps" :key="step"><InlineText :text="step" /></li>
    </ol>
    <BlockCards v-if="block.cards?.length" class="cards-gap" :cards="block.cards" :wide="wide" />
    <FaqList v-if="block.faq?.length" class="mt-6" :items="block.faq" />
    <p v-if="block.links?.length" class="flex flex-wrap gap-3">
      <template v-for="link in block.links" :key="link.href + link.label">
        <NuxtLink
          v-if="isLocal(link.href)"
          class="button"
          :class="{ plain: block.links.length > 3 }"
          :to="link.href"
          >{{ link.label }}</NuxtLink
        >
        <a
          v-else
          class="button"
          :class="{ plain: block.links.length > 3 }"
          :href="link.href"
          :target="link.external ? '_blank' : undefined"
          :rel="link.external ? 'noopener' : undefined"
          >{{ link.label }}</a
        >
      </template>
    </p>
    <p v-if="block.note" class="content-text"><InlineText :text="block.note" /></p>
  </section>
  </div>
</template>

<style scoped>
.content-flow > :first-child {
  margin-top: 0;
}
.cards-gap {
  margin-top: 1.75rem;
}
.list {
  display: grid;
  max-width: 48rem;
  margin-top: 1.25rem;
}
.terms {
  max-width: none;
  gap: 1.5rem 2.5rem;
}
.terms li > strong:first-child {
  display: block;
  color: var(--ink);
  font-family: var(--font-story);
  font-size: 1.3rem;
  font-weight: 400;
  line-height: 1.3;
}
@media (min-width: 48rem) {
  .terms {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
.ticks {
  gap: 0.8rem;
}
.ticks li {
  position: relative;
  padding-left: 2.2rem;
}
/* Ticked off by hand. */
.ticks li::before {
  position: absolute;
  top: 0.15em;
  left: 0;
  width: 1.45rem;
  height: 1.35rem;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 22' fill='none' stroke='%23c9402f' stroke-width='3.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3 12.5c2 2 3.600 4 5 6.500C11 12 15 6.500 21 3'/%3E%3C/svg%3E") no-repeat;
  content: "";
}
/* Stops along a road. */
.route li {
  position: relative;
  padding: 0 0 1.5rem 3.2rem;
}
.route li::before {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 1.7rem;
  background: repeating-linear-gradient(#fff5e0 0 0.7rem, transparent 0.7rem 1.4rem) 50% 0 / 3px 100% no-repeat #5b4a78;
  content: "";
}
.route li:first-child::before {
  border-radius: 0.8rem 0.6rem 0 0;
}
.route li:last-child::before {
  border-radius: 0 0 0.6rem 0.8rem;
}
.route li::after {
  position: absolute;
  top: 0.15rem;
  left: 0.2rem;
  width: 1.3rem;
  height: 1.3rem;
  border: 3px solid var(--ink);
  border-radius: 52% 48% 55% 45%;
  background: #ffd873;
  content: "";
}
.route li:last-child {
  padding-bottom: 0.5rem;
}
</style>
