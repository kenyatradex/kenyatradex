<script setup lang="ts">
const { data: page } = await useAsyncData("page:about", () =>
  queryCollection("pages").where("slug", "=", "about").first(),
);

if (!page.value) throw createError({ statusCode: 404, statusMessage: "About Page Not Found" });

useHead(getPageHead(page.value));
</script>

<template>
  <div v-if="page" :data-content-id="page.id">
    <WhatsAppButton v-bind="page.whatsapp" />
    <PageHero :hero="page.hero" :title="page.title" />
    <div class="site-container grid gap-10 py-12 lg:grid-cols-[minmax(0,1fr)_330px] lg:py-20">
      <div class="min-w-0"><ContentBlocks :blocks="page.blocks || []" /></div>
      <aside class="lg:self-start"><ContentBlocks :blocks="page.sidebar || []" /></aside>
    </div>
  </div>
</template>
