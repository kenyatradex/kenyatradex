<script setup lang="ts">
/** His links to the port's and customs' own systems, as cargo tags hung on a rope. The block's first paragraph introduces them. */
const props = defineProps<{ block: Block }>();
const intro = computed(() => props.block.paragraphs?.[0]);
const tags = computed(() => props.block.paragraphs?.slice(1) || []);
</script>

<template>
  <section class="tools">
    <div class="site-container">
      <h4>{{ block.title }}</h4>
      <p v-if="intro">{{ intro }}</p>
    </div>
    <div class="line">
      <svg viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M-10 8Q600 76 1210 8" /><path d="M-10 8Q600 76 1210 8" /></svg>
      <ul class="site-container">
        <li v-for="(tag, index) in tags" :key="tag" :style="{ '--n': index }"><InlineText :text="tag" /></li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.tools {
  overflow: hidden;
  padding-bottom: clamp(4rem, 8vw, 7rem);
}
.tools > .site-container {
  display: grid;
  justify-items: center;
  gap: 0.8rem;
  text-align: center;
}
h4 {
  font-size: clamp(1.8rem, 2.8vw, 2.6rem);
}
.line {
  position: relative;
  margin-top: 2.2rem;
}
svg {
  position: absolute;
  inset: 0 0 auto;
  width: 100%;
  height: 3.75rem;
}
path {
  fill: none;
  stroke: var(--ink);
  stroke-width: 7;
  vector-effect: non-scaling-stroke;
}
path + path {
  stroke: #d9a35c;
  stroke-dasharray: 9 3;
  stroke-width: 3.5;
}
ul {
  display: grid;
  gap: 1.2rem;
}
li {
  --paint: #ffd873;
  position: relative;
  transform-origin: 50% 0;
}
li:nth-child(5n + 2) {
  --paint: #8bdcd3;
}
li:nth-child(5n + 3) {
  --paint: #ffbfae;
}
li:nth-child(5n + 4) {
  --paint: #cfe6a6;
}
li:nth-child(5n + 5) {
  --paint: #c9d4fb;
}
/* A tag: cut corners at the top, a hole with its ring, and the colour as a band across. */
li :deep(a) {
  position: relative;
  display: grid;
  align-content: end;
  justify-items: center;
  min-height: 9.5rem;
  padding: 4.4rem 0.8rem 1.4rem;
  color: var(--ink);
  font-family: var(--font-story);
  font-size: 1.25rem;
  line-height: 1.2;
  text-align: center;
  text-decoration: none;
  filter: drop-shadow(0 6px 0 rgb(43 27 61 / 0.12));
}
li :deep(a)::before,
li :deep(a)::after {
  position: absolute;
  z-index: -1;
  clip-path: polygon(24% 0, 76% 0, 100% 2.4rem, 99% 98%, 1% 100%, 0 2.4rem);
  background: var(--ink);
  content: "";
  inset: 0;
}
li :deep(a)::after {
  inset: 3px;
  background:
    radial-gradient(circle at 50% 1.35rem, #fffaf3 0.32rem, var(--ink) 0.35rem 0.5rem, #c9342b 0.53rem 0.85rem, var(--ink) 0.88rem 1rem, transparent 1.03rem),
    linear-gradient(transparent 2.9rem, var(--ink) 0 calc(2.9rem + 2.5px), transparent 0),
    linear-gradient(var(--paint) 2.9rem, #fff 0);
}
li :deep(a:hover) {
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 0.2em;
}
/* The string each hangs by. */
li::before {
  position: absolute;
  bottom: calc(100% - 1.4rem);
  left: calc(50% - 1.5px);
  z-index: 1;
  width: 3px;
  height: 3rem;
  background: var(--ink);
  content: "";
}
@media (max-width: 63.99rem) {
  ul {
    grid-template-columns: repeat(2, 1fr);
    gap: 2rem 1.2rem;
    padding-top: 3.6rem;
  }
  li:nth-child(n + 3)::before {
    height: 3.6rem;
  }
  li:last-child:nth-child(odd) {
    grid-column: span 2;
    width: calc(50% - 0.6rem);
    margin-inline: auto;
  }
}
@media (min-width: 64rem) {
  ul {
    grid-template-columns: repeat(5, 1fr);
    gap: 2rem;
    padding-top: 4rem;
  }
  /* They follow the rope's sag. */
  li:nth-child(5n + 1),
  li:nth-child(5n + 5) {
    margin-top: -0.9rem;
  }
  li:nth-child(5n + 3) {
    margin-top: 0.3rem;
  }
}
@media (prefers-reduced-motion: no-preference) {
  li {
    animation: sway 3.4s calc(var(--n) * -0.9s) ease-in-out infinite alternate;
  }
  li :deep(a) {
    transform-origin: 50% 0;
    transition: rotate 0.6s cubic-bezier(0.3, 2.4, 0.5, 1);
  }
  li :deep(a:is(:hover, :focus-visible)) {
    rotate: -4deg;
  }
}
@keyframes sway {
  from {
    transform: rotate(-1.3deg);
  }
  to {
    transform: rotate(1.3deg);
  }
}
</style>
