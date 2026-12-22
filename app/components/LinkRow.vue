<script setup lang="ts">
/** "Related: [a](..) | [b](..)" drawn as a row of plates. The words, and the bars between them, stay in the page. */
const props = defineProps<{ text: string }>();
const lead = computed(() => props.text.slice(0, props.text.indexOf("[")).trim());
const links = computed(() => props.text.slice(props.text.indexOf("[")).split(" | "));
</script>

<template>
  <p class="link-row">
    <span v-if="lead" class="lead">{{ lead }} </span>
    <template v-for="(link, index) in links" :key="link">
      <span v-if="index" hidden> | </span><InlineText :text="link" />
    </template>
  </p>
</template>

<style scoped>
.link-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}
.lead {
  flex-basis: 100%;
  font-weight: 700;
}
.link-row :deep(a) {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  border-radius: 0.4rem;
  padding: 0.3rem 0.9rem;
  background: white;
  box-shadow: inset 0 0 0 2px var(--color-ink);
  color: var(--color-ink);
  font-weight: 700;
  line-height: 1.2;
  text-decoration: none;
}
.link-row :deep(a:hover) {
  background: var(--color-ink);
  color: white;
}
</style>
