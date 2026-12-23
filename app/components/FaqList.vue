<script setup lang="ts">
defineProps<{ items: Array<{ question: string; answer: string }> }>();
</script>

<template>
  <div class="faq">
    <details v-for="item in items" :key="item.question">
      <summary>
        <h3>{{ item.question }}</h3>
        <i aria-hidden="true" />
      </summary>
      <p class="content-text"><InlineText :text="item.answer" /></p>
    </details>
  </div>
</template>

<style scoped>
.faq {
  display: grid;
  gap: 0.8rem;
}
details {
  border-radius: var(--wonky);
  padding-inline: 1.4rem;
  background: #fff0dc;
  transition: background 0.25s;
}
details[open] {
  background: #ffe3bf;
}
summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  min-height: 4rem;
  padding-block: 0.9rem;
  cursor: pointer;
  list-style: none;
}
summary::-webkit-details-marker {
  display: none;
}
h3 {
  font-family: inherit;
  font-size: 1.15rem;
  letter-spacing: 0;
  font-weight: 800;
  line-height: 1.3;
}
summary:hover h3 {
  text-decoration: underline;
  text-underline-offset: 0.2em;
}
/* A plus whose upright lies down when it opens. */
i {
  position: relative;
  flex: none;
  width: 2rem;
  height: 2rem;
  border: 2.5px solid var(--ink);
  border-radius: 52% 48% 55% 45%;
  background: #ff8f70;
}
i::before,
i::after {
  position: absolute;
  inset: calc(50% - 1.5px) 0.4rem;
  background: var(--ink);
  content: "";
  transition: transform 0.3s;
}
i::after {
  transform: rotate(90deg);
}
[open] i::after {
  transform: rotate(0);
}
details p {
  padding-right: 3.5rem;
  padding-bottom: 1.5rem;
}
@media (prefers-reduced-motion: no-preference) {
  @supports (interpolate-size: allow-keywords) {
    details {
      interpolate-size: allow-keywords;
    }
    details::details-content {
      height: 0;
      overflow: clip;
      transition:
        height 0.35s cubic-bezier(0.3, 0, 0.1, 1),
        content-visibility 0.35s allow-discrete;
    }
    details[open]::details-content {
      height: auto;
    }
  }
}
</style>
