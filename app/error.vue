<script setup lang="ts">
import type { NuxtError } from "#app";

const props = defineProps<{ error: NuxtError }>();
const missing = computed(() => props.error.statusCode === 404);
useHead({ title: "Kenya Tradex", meta: [{ name: "robots", content: "noindex" }] });
</script>

<template>
  <NuxtLayout>
    <section class="lost sea">
      <div class="site-container">
        <p class="font-bold">{{ error.statusCode }}</p>
        <h1 class="page-hero-title mt-3">{{ missing ? "Page not found" : "Something went wrong" }}</h1>
        <p class="mt-8 flex flex-wrap gap-3">
          <a class="button" href="/">Home</a>
          <a class="button outline" href="/#services">Services</a>
          <a class="button outline" href="/#contact">Contact</a>
        </p>
      </div>
      <svg viewBox="0 0 400 190" aria-hidden="true">
        <g transform="rotate(-9 200 110)">
          <path d="M60 40H340V160H60Z" fill="#d3131d" />
          <path
            d="M80 48V152M100 48V152M120 48V152M140 48V152M160 48V152M180 48V152M200 48V152M220 48V152M240 48V152M260 48V152M280 48V152M300 48V152M320 48V152"
            stroke="#a80c14"
            stroke-width="5"
          />
          <path d="M60 40H340V160H60Z" fill="none" stroke="#97090f" stroke-width="9" />
        </g>
      </svg>
      <i aria-hidden="true" />
    </section>
  </NuxtLayout>
</template>

<style scoped>
.lost {
  position: relative;
  display: grid;
  align-content: space-between;
  min-height: 38rem;
  margin-top: calc(var(--header-height) * -1);
  overflow: clip;
  padding-top: calc(var(--header-height) + 4rem);
  background: var(--place);
}
/* One container that never made it, bobbing. */
svg {
  width: min(24rem, 80vw);
  margin: 2rem 8vw -1.5rem auto;
}
i {
  position: relative;
  height: 6rem;
  background: #128f98;
}
@media (prefers-reduced-motion: no-preference) {
  svg {
    animation: bob 5s ease-in-out infinite alternate;
  }
}
@keyframes bob {
  to {
    transform: translateY(0.9rem) rotate(2deg);
  }
}
</style>
