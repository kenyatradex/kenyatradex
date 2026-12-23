<script setup lang="ts">
definePageMeta({ content: () => ["pages", "blog"] });

const page = await usePageContent("pages", "blog");

useHead(getPageHead(page.value));

// The newsletter block is drawn by the form.
const isNewsletter = (block: { title?: string }) => block.title === "Stay Informed on Trade Regulations";
const blocks = computed(() => (page.value?.blocks || []).filter((block) => !isNewsletter(block)));
const newsletter = computed(() => page.value?.blocks?.find(isNewsletter));
</script>

<template>
  <div v-if="page" :data-content-id="page.id">
    <WhatsAppButton v-bind="page.whatsapp" />
    <StoryHero :hero="page.hero" :title="page.title" />
    <StoryBlocks wide :blocks="blocks" />
    <StoryContact><NewsletterForm :title="newsletter?.title" :body="newsletter?.paragraphs?.[0]" /></StoryContact>
  </div>
</template>
