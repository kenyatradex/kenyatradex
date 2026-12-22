<script setup lang="ts">
definePageMeta({ layout: "blog" });

const route = useRoute();
const path = `/blog/${String(route.params.slug || "")}.html`;
const { data: post } = await useAsyncData(`blog:${path}`, () => queryCollection("blog").path(path).first());

if (!post.value) throw createError({ statusCode: 404, statusMessage: "Blog post not found" });

useHead(getPageHead(post.value));
</script>

<template>
  <div v-if="post">
    <PageHero
      :hero="{ eyebrow: post.category, heading: post.heading, lead: post.lead, paragraphs: post.notes, image: post.image, imageAlt: post.imageAlt }"
      :title="post.title"
      :byline="post.byline"
    />
    <WhatsAppButton v-bind="post.whatsapp" />
    <section class="site-container py-12 lg:py-20">
      <article class="article-prose">
        <PageContents title="In This Guide" :links="post.contents" />
        <ContentRenderer :value="post" />
      </article>
    </section>
  </div>
</template>
