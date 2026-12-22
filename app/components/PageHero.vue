<script setup lang="ts">
defineProps<{
  hero?: {
    eyebrow?: string;
    heading?: string;
    lead?: string;
    paragraphs?: string[];
    items?: string[];
    actions?: Array<{ label: string; href: string; external?: boolean }>;
    image?: string;
    imageAlt?: string;
  };
  title?: string;
  byline?: string[];
}>();
</script>

<template>
  <section class="page-hero relative isolate overflow-hidden bg-[var(--color-brand-navy)] text-white">
    <NuxtImg
      v-if="hero?.image"
      class="absolute inset-0 z-[-2] h-full w-full object-cover"
      :src="hero.image"
      :alt="hero.imageAlt || ''"
      width="1600"
      height="900"
      preload
    />
    <div class="absolute inset-0 z-[-1] bg-[var(--color-brand-navy-deep)]/85" />
    <div class="site-container">
      <div class="page-hero-copy max-w-4xl">
        <p v-if="hero?.eyebrow" class="font-bold">{{ hero.eyebrow }}</p>
        <p v-if="byline?.length" class="mt-2 text-sm"><InlineText :text="byline.join(' · ')" /></p>
        <h1 class="page-hero-title mt-4 text-white">{{ hero?.heading || title }}</h1>
        <p v-if="hero?.lead" class="mt-6 max-w-2xl text-lg"><InlineText :text="hero.lead" /></p>
        <p v-for="paragraph in hero?.paragraphs || []" :key="paragraph" class="mt-3 max-w-2xl text-sm">
          <InlineText :text="paragraph" />
        </p>
        <ul v-if="hero?.items?.length" class="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <li v-for="item in hero.items" :key="item"><InlineText :text="item" /></li>
        </ul>
        <div v-if="hero?.actions?.length" class="mt-8 flex flex-wrap gap-3">
          <a
            v-for="(action, index) in hero.actions"
            :key="action.href + action.label"
            class="inline-flex min-h-11 items-center rounded-xl px-5 py-3 font-extrabold text-white no-underline"
            :class="index ? 'border border-white/50 hover:bg-white/10' : 'bg-[var(--color-brand-red)] hover:bg-[var(--color-brand-red-dark)]'"
            :href="action.href"
            :target="action.external ? '_blank' : undefined"
            :rel="action.external ? 'noopener' : undefined"
            >{{ action.label }}</a
          >
        </div>
        <slot />
      </div>
    </div>
  </section>
</template>
