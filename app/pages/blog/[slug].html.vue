<script setup lang="ts">
definePageMeta({ content: (route) => ["blog", `/blog/${String(route.params.slug)}.html`] });

const route = useRoute();
const path = `/blog/${String(route.params.slug || "")}.html`;
const post = await usePageContent("blog", path);

useHead(getPageHead(post.value));
</script>

<template>
  <div v-if="post">
    <StoryHero
      :hero="{ eyebrow: post.category, heading: post.heading, lead: post.lead, paragraphs: post.notes, image: post.image, imageAlt: post.imageAlt }"
      :title="post.title"
      :byline="post.byline"
    />
    <WhatsAppButton v-bind="post.whatsapp" />
    <section class="article site-container">
      <PageContents class="guide" title="In This Guide" :links="post.contents" />
      <article class="article-prose">
        <ContentRenderer :value="post" />
      </article>
    </section>
    <StoryContact />
  </div>
</template>

<style scoped>
.article {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 2.5rem 5rem;
  padding-block: 1rem clamp(3rem, 6vw, 5rem);
}
@media (min-width: 64rem) {
  .article {
    grid-template-columns: 19rem minmax(0, 1fr);
    align-items: start;
  }
  .guide {
    position: sticky;
    top: 7rem;
    max-height: calc(100vh - 8.5rem);
    overflow-y: auto;
  }
  .article-prose {
    margin-inline: 0;
  }
}
</style>
