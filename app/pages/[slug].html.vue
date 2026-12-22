<script setup lang="ts">
const route = useRoute();
const slug = String(route.params.slug || "");
const { data: page } = await useAsyncData(`service:${slug}`, () =>
  queryCollection("services").where("slug", "=", slug).first(),
);

if (!page.value) throw createError({ statusCode: 404, statusMessage: "Page Not Found" });

useHead(getPageHead(page.value));
</script>

<template>
  <ServicePageView v-if="page" :data-content-id="page.id" :page="page" />
</template>
