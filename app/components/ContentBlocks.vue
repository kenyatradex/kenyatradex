<script setup lang="ts">
type Link = { label: string; href: string; external?: boolean };
type Block = {
  type?: string;
  title?: string;
  eyebrow?: string;
  id?: string;
  level?: number;
  body?: string;
  paragraphs?: string[];
  items?: string[];
  ordered?: boolean;
  steps?: string[];
  cards?: Array<{
    title: string;
    body?: string;
    items?: string[];
    links?: Link[];
    href?: string;
    image?: string;
    imageAlt?: string;
    logos?: Array<{ image: string; imageAlt: string }>;
  }>;
  table?: { head: string[]; rows: string[][] };
  faq?: Array<{ question: string; answer: string }>;
  links?: Link[];
  image?: string;
  imageAlt?: string;
  note?: string;
};

defineProps<{ blocks: Block[]; wide?: boolean }>();

const isLocal = (href: string) => href.startsWith("/") && !href.startsWith("/downloads/");
const isBig = (block: Block) => block.title && (block.level || 2) < 3;

/** Several very short lines in a row are facts, not paragraphs. */
const isFact = (text: string) => text.length < 48 && !/[[\n]/.test(text);
const facts = (block: Block) => {
  const found = block.title ? [] : (block.paragraphs || []).filter(isFact);
  return found.length > 2 ? found : [];
};
const paragraphs = (block: Block) => {
  const short = facts(block);
  return (block.paragraphs || []).filter((text) => !short.includes(text));
};
const isLinkRow = (text: string) => /^[^[\n]{0,40}(\[[^\]]+\]\([^)\s]+\)( \| |$)){3,}$/.test(text);

const isRoute = (block: Block) => block.ordered || /\bprocess\b|\bworks$|\bstep/i.test(block.title || "");
const isTerms = (items: string[]) => items.every((item) => /^\*\*[^*]+\*\*/.test(item));
</script>

<template>
  <section
    v-for="(block, index) in blocks"
    :id="block.id"
    :key="`${index}-${block.title || ''}`"
    class="content-flow scroll-mt-28"
    :class="isBig(block) ? 'mt-14 first:mt-0 lg:mt-20' : 'mt-7 first:mt-0'"
  >
    <p v-if="block.eyebrow" class="font-bold">{{ block.eyebrow }}</p>
    <component
      :is="`h${block.level || 2}`"
      v-if="block.title"
      :class="isBig(block) ? ['section-title', { large: wide }] : 'text-xl font-extrabold'"
      ><InlineText :text="block.title"
    /></component>
    <p v-if="block.body" class="content-text"><InlineText :text="block.body" /></p>
    <div v-if="facts(block).length" class="facts">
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
      :class="isRoute(block) ? 'route' : isTerms(block.items) ? 'terms' : 'ticks'"
    >
      <li v-for="item in block.items" :key="item"><InlineText :text="item" /></li>
    </component>
    <ol v-if="block.steps?.length" class="list route content-text">
      <li v-for="step in block.steps" :key="step"><InlineText :text="step" /></li>
    </ol>
    <BlockCards v-if="block.cards?.length" class="cards-gap" :cards="block.cards" :wide="wide" />
    <div v-if="block.faq?.length" class="faq">
      <details v-for="item in block.faq" :key="item.question">
        <summary>
          <h3>{{ item.question }}</h3>
          <Icon name="lucide:plus" aria-hidden="true" />
        </summary>
        <p class="content-text"><InlineText :text="item.answer" /></p>
      </details>
    </div>
    <p v-if="block.links?.length" class="flex flex-wrap gap-3">
      <template v-for="link in block.links" :key="link.href + link.label">
        <NuxtLink
          v-if="isLocal(link.href)"
          class="button"
          :class="{ outline: block.links.length > 3 }"
          :to="link.href"
          >{{ link.label }}</NuxtLink
        >
        <a
          v-else
          class="button"
          :class="{ outline: block.links.length > 3 }"
          :href="link.href"
          :target="link.external ? '_blank' : undefined"
          :rel="link.external ? 'noopener' : undefined"
          >{{ link.label }}</a
        >
      </template>
    </p>
    <p v-if="block.note" class="content-text"><InlineText :text="block.note" /></p>
  </section>
</template>

<style scoped>
.large {
  max-width: 24ch;
  font-size: clamp(2.1rem, 5.4vw, 4.6rem);
  line-height: 0.98;
}
.cards-gap {
  margin-top: 1.75rem;
}
.facts {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.facts p {
  border-radius: 0.4rem;
  padding: 0.35rem 0.8rem;
  background: var(--place, #ffc21a);
  color: var(--color-ink);
  font-weight: 700;
}

.list {
  display: grid;
  margin-top: 1.25rem;
}
.terms {
  max-width: none;
  column-gap: 2.5rem;
}
.terms li {
  border-top: 2px solid var(--color-ink);
  padding-block: 0.9rem;
}
.terms :deep(strong:first-child) {
  color: var(--color-ink);
}
@media (min-width: 48rem) {
  .terms {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
.ticks {
  gap: 0.7rem;
}
/* Each one is a small container. */
.ticks li {
  position: relative;
  padding-left: 2rem;
}
.ticks li::before {
  position: absolute;
  top: 0.45em;
  left: 0;
  width: 1.2rem;
  height: 0.75rem;
  background: repeating-linear-gradient(90deg, #97090f 0 2px, #d3131d 2px 5px);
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
  width: 1.6rem;
  background: repeating-linear-gradient(#fff 0 0.7rem, transparent 0.7rem 1.4rem) 50% 0 / 3px 100% no-repeat #262b42;
  content: "";
}
.route li::after {
  position: absolute;
  top: 0.15rem;
  left: 0.2rem;
  width: 1.2rem;
  height: 1.2rem;
  border: 4px solid var(--color-ink);
  border-radius: 50%;
  background: #ffc21a;
  content: "";
}
.route li:last-child {
  padding-bottom: 0.5rem;
}

.faq {
  margin-top: 1.5rem;
  border-bottom: 2px solid var(--color-ink);
}
.faq details {
  border-top: 2px solid var(--color-ink);
}
.faq summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  min-height: 3.75rem;
  padding-block: 0.8rem;
  cursor: pointer;
  list-style: none;
}
.faq summary::-webkit-details-marker {
  display: none;
}
.faq h3 {
  font-size: 1.15rem;
  font-weight: 800;
  line-height: 1.3;
}
.faq summary :deep(.iconify) {
  flex: none;
  font-size: 1.5rem;
  transition: transform 0.25s;
}
.faq [open] summary :deep(.iconify) {
  transform: rotate(45deg);
}
.faq details > p {
  padding-bottom: 1.4rem;
}
</style>
