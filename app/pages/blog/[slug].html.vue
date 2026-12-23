<script setup lang="ts">
definePageMeta({ layout: "blog" });

const route = useRoute();
const path = `/blog/${String(route.params.slug || "")}.html`;
const { data: post } = await useAsyncData(`blog:${path}`, () => queryCollection("blog").path(path).first());

if (!post.value) throw createError({ statusCode: 404, statusMessage: "Blog post not found" });

useHead(getPageHead(post.value));
</script>

<template>
  <div v-if="post" :class="placeOf(path)">
    <PageHero
      :hero="{ eyebrow: post.category, heading: post.heading, lead: post.lead, paragraphs: post.notes, image: post.image, imageAlt: post.imageAlt }"
      :title="post.title"
      :byline="post.byline"
    />
    <WhatsAppButton v-bind="post.whatsapp" />
    <section class="article-page site-container py-14 lg:py-24">
      <PageContents class="article-guide" title="In This Guide" :links="post.contents" />
      <article class="article-prose">
        <ContentRenderer :value="post" />
      </article>
    </section>
  </div>
</template>

<style scoped>
.article-page {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 2.5rem 5rem;
}
@media (min-width: 64rem) {
  .article-page {
    grid-template-columns: 18rem minmax(0, 1fr);
    align-items: start;
  }
  .article-guide {
    position: sticky;
    top: 6.5rem;
    max-height: calc(100vh - 8rem);
    overflow-y: auto;
  }
  .article-prose {
    margin-inline: 0;
  }
}
</style>
