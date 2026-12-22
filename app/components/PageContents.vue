<script setup lang="ts">
defineProps<{ title?: string; links?: Array<{ label: string; href: string }> }>();
</script>

<template>
  <nav v-if="links?.length" class="guide" :aria-label="title">
    <h2 v-if="title" class="text-xl font-extrabold">{{ title }}</h2>
    <ul class="mt-3">
      <li v-for="link in links" :key="link.href">
        <a :href="link.href">{{ link.label }}</a>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
.guide {
  padding: 1.5rem clamp(1.25rem, 3vw, 2rem);
  background: var(--place, #ffc21a);
  color: var(--color-ink);
}
.guide h2 {
  margin: 0;
  border: 0;
  padding: 0;
  font-size: 1.5rem;
}
.guide ul {
  margin-bottom: 0;
  padding: 0;
  list-style: none;
}
.guide li + li {
  margin: 0;
}
.guide a {
  display: flex;
  align-items: center;
  min-height: 2.75rem;
  border-top: 1px solid rgb(10 16 48 / 0.35);
  color: inherit;
  font-weight: 700;
  line-height: 1.3;
  text-decoration: none;
}
.guide a:hover {
  text-decoration: underline;
}
</style>
