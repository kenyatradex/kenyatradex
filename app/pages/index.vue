<script setup lang="ts">
const { data: page } = await useAsyncData("page:home", () => queryCollection("pages").where("slug", "=", "home").first());

if (!page.value) throw createError({ statusCode: 404, statusMessage: "Home Page Not Found" });

useHead(getPageHead(page.value));
</script>

<template>
  <div v-if="page" :data-content-id="page.id">
    <WhatsAppButton v-bind="page.whatsapp" />
    <PageHero :hero="page.hero" :title="page.title" />
    <HomeBody :page="page" />
  </div>
</template>
