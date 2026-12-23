<script setup lang="ts">
/** What the calculator worked out: a slip of rows with the answer at the foot. */
defineProps<{ title: string; rows: Array<[label: string, value: string]>; answer: [label: string, value: string] }>();
</script>

<template>
  <div class="slip" aria-live="polite">
    <h3>{{ title }}</h3>
    <p v-for="[label, value] in rows" :key="label">
      <span>{{ label }}</span><strong>{{ value }}</strong>
    </p>
    <div class="total">
      <span>{{ answer[0] }}</span><strong>{{ answer[1] }}</strong>
    </div>
    <slot />
  </div>
</template>

<style scoped>
.slip {
  margin-top: 0.75rem;
  border-radius: 1.2rem 0.8rem 1.3rem 0.7rem;
  padding: clamp(1.25rem, 3vw, 1.75rem);
  background: var(--ink);
  color: white;
}
h3 {
  margin-bottom: 0.75rem;
}
p {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.25rem 1rem;
  border-bottom: 1px solid rgb(255 255 255 / 0.12);
  padding-block: 0.75rem;
}
.total {
  display: grid;
  justify-items: center;
  margin-top: 1rem;
  border-radius: 0.8rem 0.5rem 0.9rem 0.5rem;
  padding: 1rem;
  background: #ffd873;
  color: var(--ink);
  font-weight: 700;
  text-align: center;
}
.total strong {
  font-family: var(--font-story);
  font-size: clamp(1.6rem, 5vw, 2.25rem);
  font-weight: 400;
  line-height: 1.2;
}
@media (prefers-reduced-motion: no-preference) {
  .total {
    animation: settle 0.5s cubic-bezier(0.2, 0.7, 0.2, 1);
  }
}
@keyframes settle {
  from {
    opacity: 0;
    transform: translateY(-0.75rem);
  }
}
</style>
