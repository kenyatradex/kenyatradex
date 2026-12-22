<script setup lang="ts">
import type { ServicesCollectionItem } from "@nuxt/content";

const props = defineProps<{ page: ServicesCollectionItem }>();

const place = placeOf(props.page.path || "");

/** The questions, and a closing call if there is one, get the full width after the two columns. */
const all = computed(() => [...(props.page.heroBlocks || []), ...(props.page.blocks || [])]);
const asks = (title = "") => /questions|FAQs?$/i.test(title);
const closing = computed(() => {
  const last = all.value.at(-1);
  return last?.title && last.links?.length ? last : undefined;
});
const questions = computed(() => all.value.find((block) => block.title && (block.faq?.length || asks(block.title))));
const main = computed(() => all.value.filter((block) => block !== closing.value && block !== questions.value));
const answers = computed(
  () =>
    questions.value?.faq ||
    questions.value?.cards?.map(({ title, body }) => ({ question: title, answer: body || "" })) ||
    [],
);

/** Pages about moving cargo across the region also get the map. */
const { data: site } = await useAsyncData("site:settings:footer", () =>
  queryCollection("site").where("slug", "=", "settings").first(),
);
const mapped = /^\/(overland-transport|transit-cargo|cross-border|project-logistics)/.test(props.page.path || "");
</script>

<template>
  <div :class="place">
    <WhatsAppButton v-bind="page.whatsapp" />
    <PageHero :hero="page.hero" :title="page.title" />
    <div class="site-container grid gap-14 py-14 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-16 lg:py-24">
      <div class="min-w-0">
        <PageContents
          class="mb-8 [&_ul]:gap-x-8 sm:[&_ul]:columns-2 [&_li]:break-inside-avoid"
          title="On this page"
          :links="page.contents"
        />
        <ContentBlocks :blocks="main" />
      </div>
      <aside id="quote-form" class="space-y-8 scroll-mt-28 lg:sticky lg:bottom-8 lg:self-end">
        <QuoteForm v-if="page.form" v-bind="page.form" class="sheet" />
        <ContentBlocks v-if="page.sidebar?.length" :blocks="page.sidebar.filter((b) => b.title !== page.form?.title)" />
      </aside>
    </div>
    <CoverageMap v-if="mapped" :countries="site?.coverage || []" />
    <section v-if="questions" :id="questions.id" class="questions">
      <div class="site-container">
        <h2 class="section-title">{{ questions.title }}</h2>
        <FaqList :items="answers" />
      </div>
    </section>
    <section v-if="closing" class="closing">
      <div class="site-container">
        <ContentBlocks wide :blocks="[closing]" />
      </div>
    </section>
  </div>
</template>

<style scoped>
.questions {
  padding-block: clamp(3.5rem, 7vw, 6rem);
  background: #f1eadb;
}
.questions .site-container {
  display: grid;
  gap: 2rem 4rem;
}
@media (min-width: 64rem) {
  .questions .site-container {
    grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
    align-items: start;
  }
  .questions h2 {
    position: sticky;
    top: 7rem;
  }
}
.closing {
  padding-block: clamp(3.5rem, 7vw, 6rem);
  background: var(--place);
}
.closing :deep(.content-text) {
  color: inherit;
  font-size: 1.125rem;
  font-weight: 500;
}
</style>
