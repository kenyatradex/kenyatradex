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

defineProps<{ blocks: Block[] }>();

const isLocal = (href: string) => href.startsWith("/") && !href.startsWith("/downloads/");
</script>

<template>
  <section
    v-for="(block, index) in blocks"
    :id="block.id"
    :key="`${index}-${block.title || ''}`"
    class="content-flow scroll-mt-24"
    :class="block.title && (block.level || 2) < 3 ? 'border-t border-[var(--color-border)] pt-8 mt-10 first:mt-0 first:border-0 first:pt-0' : 'mt-6'"
  >
    <p v-if="block.eyebrow" class="font-bold text-[var(--color-brand-red-dark)]">{{ block.eyebrow }}</p>
    <component
      :is="`h${block.level || 2}`"
      v-if="block.title"
      class="text-[var(--color-text-primary)]"
      :class="(block.level || 2) > 2 ? 'text-xl font-extrabold' : 'section-title'"
      ><InlineText :text="block.title"
    /></component>
    <p v-if="block.body" class="content-text"><InlineText :text="block.body" /></p>
    <p v-for="paragraph in block.paragraphs || []" :key="paragraph" class="content-text">
      <InlineText :text="paragraph" />
    </p>
    <NuxtImg
      v-if="block.image"
      :src="block.image"
      :alt="block.imageAlt || ''"
      loading="lazy"
      class="max-h-20 w-auto max-w-full"
    />
    <div v-if="block.table" class="overflow-x-auto">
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
      class="content-text space-y-2 pl-5"
      :class="block.ordered ? 'list-decimal' : 'list-disc'"
    >
      <li v-for="item in block.items" :key="item"><InlineText :text="item" /></li>
    </component>
    <ol v-if="block.steps?.length" class="content-text list-decimal space-y-2 pl-5">
      <li v-for="step in block.steps" :key="step"><InlineText :text="step" /></li>
    </ol>
    <div v-if="block.cards?.length" class="grid gap-x-8 gap-y-6 sm:grid-cols-2">
      <article v-for="card in block.cards" :key="card.title" class="border-t-2 border-[var(--color-brand-red)] pt-4">
        <NuxtImg
          v-if="card.image"
          :src="card.image"
          :alt="card.imageAlt || ''"
          width="600"
          height="375"
          loading="lazy"
          class="mb-4 aspect-[8/5] w-full object-cover"
        />
        <p v-if="card.logos" class="mb-4 flex flex-wrap gap-4">
          <img v-for="logo in card.logos" :key="logo.image" :src="logo.image" :alt="logo.imageAlt" class="h-12 w-auto" loading="lazy" />
        </p>
        <h3 class="text-lg font-extrabold text-[var(--color-text-primary)]">
          <NuxtLink v-if="card.href" :to="card.href"><InlineText :text="card.title" /></NuxtLink>
          <InlineText v-else :text="card.title" />
        </h3>
        <p v-if="card.body" class="content-text mt-2"><InlineText :text="card.body" /></p>
        <ul v-if="card.items?.length" class="content-text mt-2 list-disc space-y-1 pl-5">
          <li v-for="item in card.items" :key="item"><InlineText :text="item" /></li>
        </ul>
        <p v-if="card.links?.length" class="content-text mt-2 flex flex-wrap gap-x-5">
          <a
            v-for="link in card.links"
            :key="link.href + link.label"
            :href="link.href"
            :target="link.external ? '_blank' : undefined"
            :rel="link.external ? 'noopener' : undefined"
            >{{ link.label }}</a
          >
        </p>
      </article>
    </div>
    <div v-if="block.faq?.length" class="divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]">
      <details v-for="item in block.faq" :key="item.question" class="py-4">
        <summary class="cursor-pointer">
          <h3 class="inline font-extrabold text-[var(--color-text-primary)]">{{ item.question }}</h3>
        </summary>
        <p class="content-text mt-3"><InlineText :text="item.answer" /></p>
      </details>
    </div>
    <p v-if="block.links?.length" class="content-text flex flex-wrap gap-x-5 gap-y-2">
      <template v-for="link in block.links" :key="link.href + link.label">
        <NuxtLink v-if="isLocal(link.href)" :to="link.href">{{ link.label }}</NuxtLink>
        <a
          v-else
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
