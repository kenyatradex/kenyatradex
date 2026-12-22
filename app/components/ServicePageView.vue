<script setup lang="ts">
import type { ServicesCollectionItem } from "@nuxt/content";

const props = defineProps<{ page: ServicesCollectionItem }>();

const place = placeOf(props.page.path || "");
</script>

<template>
  <div :class="place">
    <WhatsAppButton v-bind="page.whatsapp" />
    <PageHero :hero="page.hero" :title="page.title" />
    <div class="site-container grid gap-14 py-14 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-16 lg:py-24">
      <div class="min-w-0">
        <PageContents class="mb-8" title="On this page" :links="page.contents" />
        <ContentBlocks :blocks="[...(page.heroBlocks || []), ...(page.blocks || [])]" />
      </div>
      <aside id="quote-form" class="space-y-8 scroll-mt-28 lg:sticky lg:bottom-8 lg:self-end">
        <QuoteForm v-if="page.form" v-bind="page.form" class="sheet" />
        <ContentBlocks v-if="page.sidebar?.length" :blocks="page.sidebar.filter((b) => b.title !== page.form?.title)" />
      </aside>
    </div>
  </div>
</template>
