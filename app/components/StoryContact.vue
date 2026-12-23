<script setup lang="ts">
/** The last stretch of a page: how to reach him, the form, and the last truck home. */
const props = defineProps<{ blocks?: Block[]; form?: InstanceType<typeof import("./QuoteForm.vue").default>["$props"] }>();
/** A short list of contacts leaves room for a drawing beside the form. */
const beside = ({ sea: "ocean", sky: "air", gate: "clearing", desk: "customs", highway: "road", drive: "car", depot: "store", kiosk: "china", crew: "project" } as const)[placeOf(useRoute().path)];
const roomy = computed(() => props.form && (props.blocks || []).reduce((sum, { paragraphs, links, items }) => sum + (paragraphs?.length || 0) + (links?.length || 0) + (items?.length || 0), 0) < 9);
</script>

<template>
  <section class="contact wavy" :class="{ bare: !blocks?.length && !form }">
    <div v-if="blocks?.length || form" class="site-container" :class="{ both: blocks?.length && form }">
      <div v-if="blocks?.length"><ContentBlocks :blocks="blocks" /><DrawnScene v-if="roomy" :name="beside" class="beside" /></div>
      <div v-if="form" id="quote-form" class="scroll-mt-28"><QuoteForm v-bind="form" class="sheet" /></div>
    </div>
    <slot />
    <DrawnScene name="foot" class="last" />
  </section>
</template>

<style scoped>
.contact {
  overflow: hidden;
  padding-top: clamp(4.5rem, 9vw, 8rem);
  background: linear-gradient(in oklch, #ffcdb9, #ffe3bf);
}
.bare {
  padding-top: 6rem;
}
.site-container {
  display: grid;
  gap: 3rem;
}
.site-container:not(.both) {
  max-width: 46rem;
}
.beside {
  display: none;
}
@media (min-width: 64rem) {
  .beside {
    display: block;
    width: min(100%, 27rem);
    margin-top: 3.5rem;
  }
}
.last {
  min-width: 60rem;
  margin-top: -2rem;
}
.bare .last {
  margin-top: 0;
}
@media (min-width: 64rem) {
  .both {
    grid-template-columns: 1fr 1.05fr;
    gap: 5rem;
  }
}
</style>
