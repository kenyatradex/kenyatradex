<script setup lang="ts">
const { data: page } = await useAsyncData("page:import-duty-calculator", () =>
  queryCollection("pages").where("slug", "=", "import-duty-calculator").first(),
);

if (!page.value) throw createError({ statusCode: 404, statusMessage: "Calculator Page Not Found" });

// The form's own title and introduction are drawn by the form.
const blocks = computed(() => (page.value?.blocks || []).filter((block) => block.id !== "quote-form"));
const disclaimer = computed(() =>
  (page.value?.blocks || []).find((block) => block.id === "quote-form")?.paragraphs?.find((p) => p.includes("Disclaimer")),
);

useHead(getPageHead(page.value));
</script>

<template>
  <div v-if="page" class="customs" :data-content-id="page.id">
    <WhatsAppButton v-bind="page.whatsapp" />
    <PageHero :hero="page.hero" :title="page.title" />
    <div class="site-container grid gap-14 py-14 lg:grid-cols-[minmax(0,1fr)_23rem] lg:py-24">
      <div class="min-w-0">
        <ContentBlocks :blocks="blocks.slice(0, 2)" />
        <ImportDutyCalculator class="my-8" />
        <p v-if="disclaimer" class="content-text"><InlineText :text="disclaimer" /></p>
        <ContentBlocks :blocks="blocks.slice(2)" class="mt-10" />
      </div>
      <aside id="quote-form" class="scroll-mt-28 lg:sticky lg:bottom-8 lg:self-end"><QuoteForm v-if="page.form" v-bind="page.form" class="sheet" /></aside>
    </div>
  </div>
</template>
