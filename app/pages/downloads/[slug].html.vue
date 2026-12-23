<script setup lang="ts">
definePageMeta({ content: (route) => ["downloads", String(route.params.slug)] });

const route = useRoute();
const slug = String(route.params.slug || "");
const page = await usePageContent("downloads", slug);

const introBlock = computed(() => page.value?.blocks?.[0]);

useSeoMeta(getEditablePageSeo(page.value));
useHead(getEditablePageHead(page.value));
</script>

<template>
  <div v-if="page" :data-content-id="page.id">
    <StoryHero
      :hero="{ eyebrow: 'Kenya Tradex download', heading: page.hero?.heading || page.title, lead: page.hero?.lead || page.description, image: page.hero?.image || page.image || '/images/home-hero-og.jpg', imageAlt: page.hero?.imageAlt || page.hero?.heading || page.title }"
    >
      <a v-if="page.pdf" class="inked" :href="page.pdf" target="_blank" rel="noopener"><Icon name="lucide:file-down" aria-hidden="true" /> Download resource</a>
      <a class="inked plain" href="#quote-form"><Icon name="lucide:send" aria-hidden="true" /> Request help</a>
    </StoryHero>
    <StoryBlocks :blocks="[{ ...introBlock, title: introBlock?.title || 'Before you move cargo', body: introBlock?.body || page.description }, ...(page.blocks || []).slice(1)]" />
    <StoryContact :form="page.form" :blocks="page.pdf ? [{ title: 'Download file', links: [{ label: 'Open PDF', href: page.pdf, external: true }] }] : []" />
  </div>
</template>
