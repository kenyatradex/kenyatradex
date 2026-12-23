<script setup lang="ts">
definePageMeta({ content: () => ["pages", "about"] });

const page = await usePageContent("pages", "about");

useHead(getPageHead(page.value));

// The untitled blocks at the top are his credentials. Each logo belongs to the line after it.
const firstTitle = computed(() => (page.value?.blocks || []).findIndex((block) => block.title));
const credentials = computed(() => {
  const lead = (page.value?.blocks || []).slice(0, firstTitle.value);
  return lead.flatMap(({ paragraphs = [] }, index) =>
    paragraphs.map((text, line) => ({ text, logo: line ? undefined : lead[index - 1] })),
  );
});
</script>

<template>
  <div v-if="page" :data-content-id="page.id">
    <WhatsAppButton v-bind="page.whatsapp" />
    <StoryHero :hero="page.hero" :title="page.title">
      <template #intro>
        <ul class="badges">
          <li v-for="item in credentials" :key="item.text">
            <img v-if="item.logo?.image" :src="item.logo.image" :alt="item.logo.imageAlt" /><InlineText :text="item.text" />
          </li>
        </ul>
      </template>
    </StoryHero>
    <StoryBlocks :blocks="(page.blocks || []).slice(firstTitle)" />
    <StoryContact :blocks="page.sidebar?.filter(({ title }) => title !== page?.form?.title)" :form="page.form" />
  </div>
</template>

<style scoped>
.badges {
  display: flex;
  flex-wrap: wrap;
  gap: 0.8rem;
  margin-top: 1.8rem;
}
.badges li {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  min-height: 3.5rem;
  border-radius: var(--wonky);
  padding: 0.4rem 1.1rem;
  background: #fff0dc;
  font-weight: 700;
}
.badges li:nth-child(even) {
  background: #ddf1ea;
}
.badges img {
  width: auto;
  height: 2.4rem;
}
</style>
