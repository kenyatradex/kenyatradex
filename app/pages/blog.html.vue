<script setup lang="ts">
definePageMeta({ layout: "blog" });

const { data: page } = await useAsyncData("page:blog", () =>
  queryCollection("pages").where("slug", "=", "blog").first(),
);

if (!page.value) throw createError({ statusCode: 404, statusMessage: "Blog Page Not Found" });

useHead(getPageHead(page.value));

// The newsletter block is drawn by the form.
const isNewsletter = (block: { title?: string }) => block.title === "Stay Informed on Trade Regulations";
const blocks = computed(() => (page.value?.blocks || []).filter((block) => !isNewsletter(block)));
const newsletter = computed(() => page.value?.blocks?.find(isNewsletter));
</script>

<template>
  <div v-if="page" :data-content-id="page.id">
    <WhatsAppButton v-bind="page.whatsapp" />
    <PageHero :hero="page.hero" :title="page.title" />
    <div class="site-container py-14 lg:py-24">
      <ContentBlocks wide :blocks="blocks" />
    </div>
    <NewsletterForm :title="newsletter?.title" :body="newsletter?.paragraphs?.[0]" />
  </div>
</template>
