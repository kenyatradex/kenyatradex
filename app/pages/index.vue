<script setup lang="ts">
const { data: page } = await useAsyncData("page:home", () => queryCollection("pages").where("slug", "=", "home").first());

if (!page.value) throw createError({ statusCode: 404, statusMessage: "Home Page Not Found" });

useHead(getPageHead(page.value));

// The licence and membership numbers painted on the container, as they're written in the trust card further down.
const credentials = computed(() => page.value?.blocks?.[0]?.cards?.[0]?.body?.split("\n") || []);
const stamp = computed(() => {
  const [label, number] = (credentials.value.find((line: string) => line.startsWith("Customs License")) || "").split(": ");
  return label && number ? { label, number } : undefined;
});
</script>

<template>
  <div v-if="page" :data-content-id="page.id">
    <WhatsAppButton v-bind="page.whatsapp" />
    <HomeOpening :hero="page.hero || {}" :marks="credentials.slice(0, 2)" :stamp="stamp" />
    <section class="site-container content-flow pt-16 lg:pt-24">
      <p class="opening-lead">{{ page.hero?.lead }}</p>
      <p v-for="line in page.hero?.paragraphs || []" :key="line" class="content-text"><InlineText :text="line" /></p>
    </section>
    <HomeBody :page="page" />
  </div>
</template>

<style scoped>
.opening-lead {
  font-size: clamp(1.4rem, 2.7vw, 2.2rem);
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.3;
  max-width: 46ch;
}
</style>
