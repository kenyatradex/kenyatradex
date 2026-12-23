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
    <h2 v-if="title" class="name">{{ title }}</h2>
    <ul class="mt-3">
      <li v-for="link in links" :key="link.href">
        <a :href="link.href" :aria-current="here === link.href ? 'location' : undefined">{{ link.label }}</a>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
.guide {
  border: 2.5px solid var(--ink);
  border-radius: 5px 8px 4px 7px;
  padding: 1.4rem clamp(1.1rem, 2vw, 1.6rem);
  background: #fff3c9;
}
.name {
  font-size: 1.5rem !important;
}
li + li {
  border-top: 1.5px dashed rgb(43 27 61 / 0.35);
}
a {
  display: flex;
  align-items: center;
  min-height: 2.75rem;
  padding-block: 0.4rem;
  font-weight: 700;
  line-height: 1.3;
  text-decoration: none;
}
a:hover {
  text-decoration: underline;
}
/* A small hand-drawn dot beside where you are. */
a::before {
  flex: none;
  width: 0;
  height: 0.75rem;
  border-radius: 52% 48% 55% 45%;
  background: #e2473d;
  content: "";
  transition:
    width 0.25s,
    margin 0.25s;
}
a[aria-current]::before {
  width: 0.75rem;
  margin-right: 0.6rem;
}
</style>
