<script setup lang="ts">
const { data: page } = await useAsyncData("page:about", () =>
  queryCollection("pages").where("slug", "=", "about").first(),
);

if (!page.value) throw createError({ statusCode: 404, statusMessage: "About Page Not Found" });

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
  <div v-if="page" class="road" :data-content-id="page.id">
    <WhatsAppButton v-bind="page.whatsapp" />
    <PageHero :hero="page.hero" :title="page.title" />
    <div class="site-container grid gap-14 py-14 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-16 lg:py-24">
      <div class="min-w-0">
        <ul class="mb-14 flex flex-wrap gap-2">
          <li v-for="item in credentials" :key="item.text" class="flex min-h-14 items-center gap-3 rounded-md bg-white px-4 font-bold shadow-[inset_0_0_0_2px_var(--color-ink)]">
            <img v-if="item.logo?.image" :src="item.logo.image" :alt="item.logo.imageAlt" class="h-9 w-auto" /><InlineText :text="item.text" />
          </li>
        </ul>
        <ContentBlocks :blocks="(page.blocks || []).slice(firstTitle)" />
      </div>
      <aside class="sheet lg:sticky lg:top-28 lg:self-start"><ContentBlocks :blocks="page.sidebar || []" /></aside>
    </div>
  </div>
</template>
