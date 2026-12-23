<script setup lang="ts">
definePageMeta({ content: () => ["pages", "import-duty-calculator"] });

const page = await usePageContent("pages", "import-duty-calculator");

// The form's own title and introduction are drawn by the form.
const blocks = computed(() => (page.value?.blocks || []).filter((block) => block.id !== "quote-form"));
const disclaimer = computed(() =>
  (page.value?.blocks || []).find((block) => block.id === "quote-form")?.paragraphs?.find((p) => p.includes("Disclaimer")),
);
/** His contact details and quick links stand beside the form. */
const contactAt = computed(() => blocks.value.findIndex(({ eyebrow, title }) => /^Contact/.test(`${title}${eyebrow}`)));
const rest = computed(() => (contactAt.value < 0 ? blocks.value.slice(2) : blocks.value.slice(2, contactAt.value)));

useHead(getPageHead(page.value));
</script>

<template>
  <div v-if="page" :data-content-id="page.id">
    <WhatsAppButton v-bind="page.whatsapp" />
    <StoryHero :hero="page.hero" :title="page.title" />
    <section class="site-container counter">
      <ContentBlocks :blocks="blocks.slice(0, 2)" />
      <div>
        <ImportDutyCalculator />
        <p v-if="disclaimer" class="small"><InlineText :text="disclaimer" /></p>
      </div>
    </section>
    <StoryBlocks :blocks="rest" />
    <StoryContact :blocks="contactAt < 0 ? [] : blocks.slice(contactAt)" :form="page.form" />
  </div>
</template>

<style scoped>
.counter {
  display: grid;
  gap: 2.5rem;
  padding-block: 1rem clamp(3rem, 6vw, 5rem);
}
@media (min-width: 64rem) {
  .counter {
    grid-template-columns: 1fr 1.6fr;
    gap: 4rem;
  }
}
</style>
