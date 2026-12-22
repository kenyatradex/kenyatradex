<script setup lang="ts">
import type { ServicesCollectionItem } from "@nuxt/content";

defineProps<{ page: ServicesCollectionItem }>();
</script>

<template>
  <div>
    <WhatsAppButton v-bind="page.whatsapp" />
    <PageHero :hero="page.hero" :title="page.title" />
    <div class="site-container grid gap-10 py-12 lg:grid-cols-[minmax(0,1fr)_330px] lg:py-20">
      <div class="min-w-0">
        <PageContents class="mb-8" title="On this page" :links="page.contents" />
        <ContentBlocks :blocks="[...(page.heroBlocks || []), ...(page.blocks || [])]" />
      </div>
      <aside id="quote-form" class="space-y-8 scroll-mt-24 lg:self-start">
        <QuoteForm v-if="page.form" v-bind="page.form" />
        <ContentBlocks v-if="page.sidebar?.length" :blocks="page.sidebar.filter((b) => b.title !== page.form?.title)" />
      </aside>
    </div>
  </div>
</template>
