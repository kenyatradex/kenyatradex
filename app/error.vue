<script setup lang="ts">
import type { NuxtError } from "#app";

const props = defineProps<{ error: NuxtError }>();
const missing = computed(() => props.error.statusCode === 404);
useHead({ title: "Kenya Tradex", meta: [{ name: "robots", content: "noindex" }] });
</script>

<template>
  <NuxtLayout>
    <section class="nowhere wavy-end">
      <div class="site-container">
        <p class="eyebrow">{{ error.statusCode }}</p>
        <h1>{{ missing ? "Page not found" : "Something went wrong" }}</h1>
        <p class="mt-8 flex flex-wrap gap-4">
          <a class="inked" href="/">Home</a>
          <a class="inked plain" href="/#services">Services</a>
          <a class="inked plain" href="/#contact">Contact</a>
        </p>
      </div>
      <div class="view"><DrawnScene name="lost" eager /></div>
    </section>
    <StoryContact />
  </NuxtLayout>
</template>

<style scoped>
.nowhere {
  position: relative;
  margin-top: calc(var(--header-height) * -1);
  overflow: hidden;
  padding-top: calc(var(--header-height) + 4rem);
  background: linear-gradient(in oklch, #b9e4f2, #e6f6ee 45%, #ffe9c4 72%);
}
.site-container {
  position: relative;
  z-index: 1;
}
h1 {
  font-size: clamp(2.6rem, 6vw, 5rem);
  line-height: 1.05;
}
.view {
  width: 210vw;
  margin: 1rem 0 0 -80vw;
}
@media (min-width: 48rem) {
  .view {
    width: max(64rem, 72vw, min(100%, 150svh));
    margin: -8vw 0 0;
  }
}
@media (min-width: 64rem) {
  .view {
    margin-left: auto;
  }
}
</style>
