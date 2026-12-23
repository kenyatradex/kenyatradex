<script setup lang="ts">
/** The last stretch of an illustrated page: how to reach him, the form, and the last truck home. */
type Page = { form?: InstanceType<typeof import("./QuoteForm.vue").default>["$props"] };
defineProps<{ blocks: InstanceType<typeof import("./ContentBlocks.vue").default>["$props"]["blocks"]; form?: Page["form"] }>();
</script>

<template>
  <section class="contact wavy">
    <div class="site-container">
      <div><ContentBlocks :blocks="blocks" /></div>
      <div id="quote-form" class="scroll-mt-28"><QuoteForm v-if="form" v-bind="form" class="form" /></div>
    </div>
    <DrawnScene name="foot" class="last" />
  </section>
</template>

<style scoped>
.contact {
  overflow: hidden;
  padding-block: clamp(4.5rem, 9vw, 8rem) 0;
  background: linear-gradient(in oklch, #ffcdb9, #ffe3bf);
}
.site-container {
  display: grid;
  gap: 3rem;
}
.form {
  border: 2.5px solid var(--ink);
  border-radius: var(--wonky);
  padding: clamp(1.4rem, 3vw, 2.6rem);
  background: white;
}
.last {
  min-width: 60rem;
  margin-top: -2rem;
}
@media (min-width: 64rem) {
  .site-container {
    grid-template-columns: 1fr 1.05fr;
    gap: 5rem;
  }
}
</style>
