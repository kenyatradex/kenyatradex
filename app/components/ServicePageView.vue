<script setup lang="ts">
import type { ServicesCollectionItem } from "@nuxt/content";

const props = defineProps<{ page: ServicesCollectionItem }>();

const all = computed<Block[]>(() => [...(props.page.heroBlocks || []), ...(props.page.blocks || [])]);
/** What comes before his first title: a few facts, and a row of related pages. */
const opening = computed(() => all.value.slice(0, Math.max(0, all.value.findIndex(({ title }) => title))));
const lines = computed(() => opening.value.flatMap(({ paragraphs = [] }) => paragraphs));
const facts = computed(() => lines.value.filter(isFact));
const related = computed(() => lines.value.filter(isLinkRow));
const plain = computed(() => lines.value.filter((line) => !isFact(line) && !isLinkRow(line)));

/** A last section that only asks people to get in touch stands beside the form. */
const closing = computed(() => {
  const last = all.value.at(-1);
  return last?.title && last.links?.length && !last.items && !last.cards ? last : undefined;
});
const main = computed(() => all.value.slice(opening.value.length).filter((block) => block !== closing.value));
const contact = computed(() => [...(closing.value ? [closing.value] : []), ...(props.page.sidebar || []).filter(({ title }) => title !== props.page.form?.title)]);
</script>

<template>
  <div>
    <WhatsAppButton v-bind="page.whatsapp" />
    <StoryHero :hero="page.hero" :title="page.title" :facts="facts">
      <template #intro>
        <p v-for="line in plain" :key="line" class="small"><InlineText :text="line" /></p>
        <PageContents class="mt-8" title="On this page" :links="page.contents" />
      </template>
    </StoryHero>
    <StoryBlocks :blocks="main" />
    <div v-if="related.length" class="site-container related"><LinkRow v-for="text in related" :key="text" :text="text" /></div>
    <StoryContact :blocks="contact" :form="page.form" />
  </div>
</template>

<style scoped>
.related {
  padding-bottom: clamp(3rem, 6vw, 5rem);
}
</style>
