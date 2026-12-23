<script setup lang="ts">
const props = defineProps<{ title?: string; links?: Array<{ label: string; href: string }> }>();

/** The last heading above the upper third of the screen is where you are. */
const here = ref("");
function find() {
  const passed = (props.links || []).filter(({ href }) => {
    const target = href.startsWith("#") && document.getElementById(decodeURIComponent(href.slice(1)));
    return target && target.getBoundingClientRect().top < innerHeight / 3;
  });
  here.value = passed.at(-1)?.href || "";
}
onMounted(() => {
  addEventListener("scroll", find, { passive: true });
  find();
});
onBeforeUnmount(() => removeEventListener("scroll", find));
</script>

<template>
  <nav v-if="links?.length" class="guide" :aria-label="title">
    <h2 v-if="title" class="text-xl font-extrabold">{{ title }}</h2>
    <ul class="mt-3">
      <li v-for="link in links" :key="link.href">
        <a :href="link.href" :aria-current="here === link.href ? 'location' : undefined">{{ link.label }}</a>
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
  padding-block: 0.4rem;
  border-top: 1px solid rgb(10 16 48 / 0.35);
  color: inherit;
  font-weight: 700;
  line-height: 1.3;
  text-decoration: none;
}
.guide a {
  padding-left: 0;
  transition:
    padding 0.25s,
    box-shadow 0.25s;
}
.guide a[aria-current] {
  padding-left: 0.9rem;
  box-shadow: inset 0.35rem 0 var(--color-ink);
}
.guide a:hover {
  text-decoration: underline;
}
</style>
