<script setup lang="ts">
/** The menu, painted straight on the sky. Once you scroll it draws in and becomes a sign let down on two ropes. */
const open = ref(false);
const afloat = ref(false);
const route = useRoute();
const { data: site } = await useContentItem("site", "settings");
const links = computed(() => site.value?.navLinks || []);
const button = computed(() => site.value?.headerButtons?.find(({ path }) => path === route.path) || site.value?.headerButton);
const out = (href: string) => (href.startsWith("https://wa.me/") ? { target: "_blank", rel: "noopener" } : {});

const float = () => (afloat.value = scrollY > 24);
const closeOnEscape = (event: KeyboardEvent) => {
  if (event.key === "Escape") open.value = false;
};
watch(open, (value) => document.body.classList.toggle("menu-open", value));
watch(() => route.fullPath, () => (open.value = false));
onMounted(() => {
  addEventListener("scroll", float, { passive: true });
  addEventListener("keydown", closeOnEscape);
  float();
});
onBeforeUnmount(() => {
  removeEventListener("scroll", float);
  removeEventListener("keydown", closeOnEscape);
  document.body.classList.remove("menu-open");
});
</script>

<template>
  <header class="site-header" :class="{ afloat: afloat || open, open }">
    <div class="board">
      <NuxtLink class="brand" to="/">
        <img src="/images/drawn/logo-mark.webp" :alt="`${site?.brand?.name || 'Kenya Tradex'} Logo`" width="52" height="52" />
        <span>{{ site?.brand?.name || "Kenya Tradex" }}<small>{{ site?.brand?.headerTagline }}</small></span>
      </NuxtLink>
      <button class="toggle" type="button" aria-label="Menu" :aria-expanded="open" aria-controls="site-navigation" @click="open = !open"><i /><i /></button>
      <ul id="site-navigation">
        <li v-for="link in links" :key="link.href">
          <a v-if="link.external" :href="link.href" target="_blank" rel="noopener" @click="open = false">{{ link.label }}</a>
          <NuxtLink v-else :to="link.href" @click="open = false">{{ link.label }}</NuxtLink>
        </li>
        <li v-if="button"><a class="inked" :href="button.href" v-bind="out(button.href)" @click="open = false">{{ button.label }}</a></li>
      </ul>
    </div>
  </header>
</template>

<style scoped>
header {
  position: sticky;
  top: 0;
  z-index: 50;
  height: var(--header-height);
  color: var(--ink);
  /* The empty sides let clicks through to the page. */
  pointer-events: none;
}
.board {
  --slow: 0.8s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  width: min(var(--site-width), 100% - var(--site-gutter) * 2);
  height: 4.5rem;
  transform: translateY(1.4rem);
  margin-inline: auto;
  transform-origin: 50% -3rem;
  pointer-events: auto;
}
.board::before,
.board::after {
  position: absolute;
  z-index: -1;
  content: "";
  opacity: 0;
}
.board::before {
  inset: 0.35rem -0.9rem;
  border: 2.5px solid var(--ink);
  border-radius: var(--wonky);
  background: #fff6e6;
}
.board::after {
  inset: -1.6rem 9% auto;
  height: 2rem;
  border-inline: 3px solid var(--ink);
}
.afloat .board {
  width: min(66rem, 100% - 3.4rem);
  transform: translateY(0.9rem);
}
.afloat .board::before,
.afloat .board::after {
  opacity: 1;
}
@media (prefers-reduced-motion: no-preference) {
  .board {
    transition:
      width var(--slow),
      transform var(--slow);
  }
  .board::before,
  .board::after {
    transition: opacity 0.4s;
  }
  .afloat .board {
    animation: settle 1.5s 0.25s ease-out;
  }
}
@keyframes settle {
  20% {
    rotate: -0.7deg;
  }
  45% {
    rotate: 0.5deg;
  }
  70% {
    rotate: -0.25deg;
  }
}
.brand {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  text-decoration: none;
}
.brand span {
  display: grid;
  font-family: var(--font-story);
  font-size: 1.35rem;
  line-height: 1.1;
  white-space: nowrap;
}
.brand small {
  font-family: Inter, sans-serif;
  font-size: 0.75rem;
  font-weight: 600;
}
ul {
  display: flex;
  align-items: center;
  gap: 0.2rem;
}
li a:not(.inked) {
  position: relative;
  display: block;
  padding: 0.7rem 0.85rem;
  font-size: 0.97rem;
  font-weight: 700;
  text-decoration: none;
  white-space: nowrap;
}
/* A stroke of the brush under the one you're pointing at. */
li a:not(.inked)::after {
  position: absolute;
  inset: auto 0.8rem 0.45rem;
  height: 0.4rem;
  border-radius: 60% 40% 50% 50% / 80% 60% 40% 20%;
  background: #ff8f70;
  content: "";
  opacity: 0.85;
  scale: 0 1;
  transform-origin: 0 50%;
  transition: scale 0.25s;
  z-index: -1;
}
li a:not(.inked):is(:hover, :focus-visible)::after {
  scale: 1 1;
}
li .inked {
  min-height: 2.8rem;
  margin-left: 0.6rem;
  padding-inline: 1.2rem;
  white-space: nowrap;
}
.toggle {
  display: none;
}
@media (max-width: 71.99rem) {
  .toggle {
    display: grid;
    place-content: center;
    gap: 0.45rem;
    width: 2.9rem;
    height: 2.9rem;
    cursor: pointer;
  }
  .toggle i {
    width: 1.7rem;
    height: 3.5px;
    border-radius: 3px;
    background: var(--ink);
    transition: transform 0.25s;
  }
  .open .toggle i:first-child {
    transform: translateY(0.33rem) rotate(43deg);
  }
  .open .toggle i:last-child {
    transform: translateY(-0.33rem) rotate(-45deg);
  }
  ul {
    position: absolute;
    top: calc(100% + 0.6rem);
    right: -1.1rem;
    left: -1.1rem;
    display: none;
    flex-direction: column;
    align-items: stretch;
    max-height: calc(100dvh - 7rem);
    overflow-y: auto;
    border: 2.5px solid var(--ink);
    border-radius: var(--wonky);
    padding: 1rem 1rem 1.4rem;
    background: #fff6e6;
    font-size: 1.1rem;
  }
  .open ul {
    display: flex;
  }
  li a:not(.inked) {
    font-family: var(--font-story);
    font-size: 1.35rem;
    font-weight: 400;
  }
  li .inked {
    display: flex;
    margin: 0.7rem 0.6rem 0;
  }
}
@media (max-width: 39.99rem) {
  .brand small {
    display: none;
  }
}
</style>
