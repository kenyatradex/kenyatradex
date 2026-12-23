<script setup lang="ts">
definePageMeta({ layout: "default" });

const route = useRoute();
const slug = String(route.params.slug || "");
const { data: page } = await useAsyncData(`download:${slug}`, () =>
  queryCollection("downloads").where("slug", "=", slug).first(),
);

if (!page.value)
  throw createError({ statusCode: 404, statusMessage: "Download Not Found" });

const introBlock = computed(() => page.value?.blocks?.[0]);

useSeoMeta(getEditablePageSeo(page.value));
useHead(getEditablePageHead(page.value));
</script>

<template>
  <div v-if="page" class="customs" :data-content-id="page.id">
    <PageHero
      :hero="{ eyebrow: 'Kenya Tradex download', heading: page.hero?.heading || page.title, lead: page.hero?.lead || page.description, image: page.hero?.image || page.image || '/images/home-hero-og.jpg', imageAlt: page.hero?.imageAlt || page.hero?.heading || page.title }"
    >
      <div class="mt-7 flex flex-wrap gap-3">
        <a v-if="page.pdf" class="button" :href="page.pdf" target="_blank" rel="noopener"><Icon name="lucide:file-down" aria-hidden="true" /> Download resource</a>
        <a class="button outline" href="#quote-form"><Icon name="lucide:send" aria-hidden="true" /> Request help</a>
      </div>
    </PageHero>
    <div class="site-container grid gap-14 py-14 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-16 lg:py-24">
      <div>
        <h2 class="section-title">{{ introBlock?.title || "Before you move cargo" }}</h2>
        <p class="content-text mt-4">{{ introBlock?.body || page.description }}</p>
        <p v-for="paragraph in introBlock?.paragraphs || []" :key="paragraph" class="content-text mt-3">{{ paragraph }}</p>
        <ContentBlocks class="mt-14" :blocks="(page.blocks || []).slice(1)" />
      </div>
      <aside id="quote-form" class="space-y-5 scroll-mt-28 lg:self-start">
        <div v-if="page.pdf" class="sheet">
          <h3 class="mb-3 text-xl font-extrabold">Download file</h3>
          <a class="button" :href="page.pdf" target="_blank" rel="noopener"><Icon name="lucide:file-down" aria-hidden="true" /> Open PDF</a>
        </div>
        <QuoteForm v-if="page.form" v-bind="page.form" class="sheet" />
      </aside>
    </div>
  </div>
</template>
