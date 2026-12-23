<script setup lang="ts">
/** "Related: [a](..) | [b](..)" drawn as a row of tags. The words, and the bars between them, stay in the page. */
const props = defineProps<{ text: string }>();
const lead = computed(() => props.text.slice(0, props.text.indexOf("[")).trim());
const links = computed(() => props.text.slice(props.text.indexOf("[")).split(" | "));
</script>

<template>
  <p class="link-row">
    <span v-if="lead" class="row-name">{{ lead }} </span>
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
  gap: 0.6rem;
}
.row-name {
  flex-basis: 100%;
  font-weight: 700;
}
.link-row :deep(a) {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  border-radius: 2rem;
  padding: 0.3rem 1.1rem;
  background: white;
  box-shadow: inset 0 0 0 1.5px rgb(43 27 61 / 0.4);
  color: var(--ink);
  font-weight: 700;
  line-height: 1.2;
  text-decoration: none;
}
.link-row :deep(a:hover) {
  background: #ffe3bf;
  box-shadow: inset 0 0 0 2px var(--ink);
}
</style>
