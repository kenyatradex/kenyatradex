<script setup lang="ts">
import type { PagesCollectionItem } from "@nuxt/content";

const props = defineProps<{ page: PagesCollectionItem }>();

const blocks = computed(() => props.page.blocks || []);
const contactAt = computed(() => blocks.value.findIndex((block) => block.id === "contact"));
</script>

<template>
  <div class="site-container py-16 lg:py-24">
    <ContentBlocks :blocks="[...(page.heroBlocks || []), ...blocks.slice(0, contactAt)]" />
    <div class="mt-10 grid gap-10 border-t border-[var(--color-border)] pt-10 lg:grid-cols-2">
      <div><ContentBlocks :blocks="blocks.slice(contactAt)" /></div>
      <div id="quote-form" class="scroll-mt-28"><QuoteForm v-if="page.form" v-bind="page.form" /></div>
    </div>
  </div>
</template>
