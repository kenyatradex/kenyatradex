<script setup lang="ts">
definePageMeta({ layout: "blog" });

const { data: page } = await useAsyncData("page:blog", () =>
  queryCollection("pages").where("slug", "=", "blog").first(),
);

if (!page.value) throw createError({ statusCode: 404, statusMessage: "Blog Page Not Found" });

useHead(getPageHead(page.value));
</script>

<template>
  <div v-if="page" :data-content-id="page.id">
    <WhatsAppButton v-bind="page.whatsapp" />
    <PageHero :hero="page.hero" :title="page.title" />
    <div class="site-container py-12 lg:py-20">
      <ContentBlocks :blocks="page.blocks || []" />
      <NewsletterForm class="mt-8" />
    </div>
  </div>
</template>
