<script setup lang="ts">
/** Where he delivers, as the signs you'd pass on the way. */
defineProps<{ block: { id?: string; eyebrow?: string; title?: string; paragraphs?: string[] } }>();
</script>

<template>
  <section :id="block.id" class="coverage scroll-mt-20">
    <div class="site-container">
      <p v-if="block.eyebrow" class="font-bold">{{ block.eyebrow }}</p>
      <h2 class="section-title mt-3">{{ block.title }}</h2>
      <div class="signs">
        <p v-for="country in block.paragraphs" :key="country">
          <span>{{ country }}</span>
        </p>
      </div>
    </div>
    <i class="tarmac" aria-hidden="true" />
  </section>
</template>

<style scoped>
.coverage {
  position: relative;
  overflow: clip;
  padding-top: clamp(3.5rem, 8vw, 6.5rem);
  background: radial-gradient(circle at 86% 8rem, #ffc21a 0 7rem, transparent 7.05rem), #ffdcb0;
  color: var(--color-ink);
}
.signs {
  position: relative;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 1.5rem 1.25rem;
  margin-top: 2.5rem;
  padding-bottom: 2rem;
}
.signs p {
  position: relative;
}
.signs span {
  display: block;
  border-radius: 0.5rem;
  padding: 0.8rem 1.2rem;
  background: #0b6f3a;
  box-shadow:
    inset 0 0 0 4px #0b6f3a,
    inset 0 0 0 7px white;
  color: white;
  font-family: var(--font-paint);
  font-size: clamp(1.4rem, 2.3vw, 2rem);
  font-weight: 900;
  font-stretch: 75%;
  line-height: 1.1;
}
.tarmac {
  display: block;
  height: 5rem;
  border-top: 0.7rem solid;
  border-image: repeating-linear-gradient(90deg, var(--color-ink) 0 3rem, #fff 3rem 6rem) 12;
  background: repeating-linear-gradient(90deg, #fff 0 4rem, transparent 4rem 9rem) 0 50% / 100% 5px no-repeat #262b42;
}
/* On one row they stand on posts at the roadside. */
@media (min-width: 80rem) {
  .signs {
    flex-wrap: nowrap;
    justify-content: space-between;
    gap: 0.5rem;
    margin-top: 3.5rem;
    padding-bottom: 8rem;
  }
  .signs p::before {
    position: absolute;
    top: 90%;
    left: calc(50% - 5px);
    width: 10px;
    height: 9.5rem;
    background: #59617e;
    content: "";
  }
  .signs p:nth-child(even) {
    top: 2.5rem;
  }
  .signs p:nth-child(even)::before {
    height: 7rem;
  }
  .signs span {
    position: relative;
    white-space: nowrap;
    padding-inline: 1rem;
    font-size: 1.3rem;
  }
}
</style>
