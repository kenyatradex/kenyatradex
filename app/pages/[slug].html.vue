<script setup lang="ts">
definePageMeta({ content: (route) => ["services", String(route.params.slug)] });

const route = useRoute();
const slug = String(route.params.slug || "");
const page = await usePageContent("services", slug);

useHead(getPageHead(page.value));
</script>

<template>
  <ServicePageView v-if="page" :data-content-id="page.id" :page="page" />
</template>
