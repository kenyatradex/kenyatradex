<script setup lang="ts">
defineProps<{ title?: string; links?: Array<{ label: string; href: string }> }>();
</script>

<template>
  <nav v-if="links?.length" class="content-text" :aria-label="title">
    <h2 v-if="title" class="font-extrabold text-[var(--color-text-primary)]">{{ title }}</h2>
    <ul class="flex flex-wrap gap-x-5 gap-y-1">
      <li v-for="link in links" :key="link.href">
        <a :href="link.href">{{ link.label }}</a>
      </li>
    </ul>
  </nav>
</template>
