<script setup lang="ts">
const props = defineProps<{ cards: Card[]; wide?: boolean }>();

/** Article cards open with short lines (category, date, minutes) before the text. */
const parts = (card: Card) => {
  const lines = (card.body || "").split("\n");
  return card.image && lines.length > 2 ? { meta: lines.slice(0, -1), body: lines.at(-1)! } : { meta: [], body: card.body || "" };
};

/** What the cards say decides how they're drawn. */
const look = computed(() => {
  const all = (test: (card: Card) => unknown) => props.cards.every(test);
  if (all((card) => card.href)) return "tags";
  if (all((card) => card.image)) return "photos";
  if (isPlates(props.cards)) return "crates";
  return "notes";
});
</script>

<template>
  <div class="cards" :class="[look, `of-${cards.length}`, { wide }]">
    <article v-for="card in cards" :key="card.title">
      <figure v-if="card.image" class="print">
        <NuxtImg :src="card.image" :alt="card.imageAlt || ''" width="720" height="450" loading="lazy" />
      </figure>
      <div class="card-words">
        <p v-if="card.logos" class="logos">
          <img v-for="logo in card.logos" :key="logo.image" :src="logo.image" :alt="logo.imageAlt" loading="lazy" />
        </p>
        <h3>
          <NuxtLink v-if="card.href" :to="card.href"><InlineText :text="card.title" /></NuxtLink>
          <InlineText v-else :text="card.title" />
        </h3>
        <p v-if="parts(card).meta.length" class="meta">
          <span v-for="line in parts(card).meta" :key="line">{{ line }}</span>
        </p>
        <p v-if="card.body"><InlineText :text="parts(card).body" /></p>
        <ul v-if="card.items?.length" class="list-disc space-y-1 pl-5">
          <li v-for="item in card.items" :key="item"><InlineText :text="item" /></li>
        </ul>
        <p v-if="card.links?.length" class="links">
          <a v-for="link in card.links" :key="link.href + link.label" :href="link.href" :target="link.external ? '_blank' : undefined" :rel="link.external ? 'noopener' : undefined">{{ link.label }}</a>
        </p>
      </div>
    </article>
  </div>
</template>

<style scoped>
.cards {
  display: grid;
  gap: 1.2rem;
}
.card-words > * + * {
  margin-top: 0.5rem;
}
.logos {
  display: flex;
  gap: 1rem;
}
.logos img {
  width: auto;
  height: 3rem;
}
.meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.2rem 1rem;
  font-size: 0.9rem;
  font-weight: 700;
}
.links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.2rem 1.2rem;
}
.links a {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  color: #b3301f;
  font-weight: 800;
}

.notes article,
.tags article {
  border-radius: var(--wonky);
  padding: 1.3rem 1.5rem 1.5rem;
  background: #fff0dc;
}
:is(.notes, .tags) article:nth-child(4n + 2) {
  background: #ffe2d8;
}
:is(.notes, .tags) article:nth-child(4n + 3) {
  background: #ddf1ea;
}
:is(.notes, .tags) article:nth-child(4n) {
  background: #ebe5f8;
}
@media (min-width: 40rem) {
  .cards:not(.photos) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (min-width: 64rem) {
  .cards.wide:not(.photos, .of-2, .of-4) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

/* A luggage label: the whole of it can be clicked. */
.tags article {
  position: relative;
  padding-left: 3.4rem;
  transition: rotate 0.3s cubic-bezier(0.3, 1.8, 0.5, 1);
}
.tags article::before {
  position: absolute;
  top: calc(50% - 0.65rem);
  left: 1.2rem;
  width: 1.3rem;
  height: 1.3rem;
  border: 2.5px solid var(--ink);
  border-radius: 50%;
  background: #fffaf3;
  content: "";
}
.tags h3 :deep(a)::after {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  content: "";
}
.tags article:hover {
  rotate: -1.2deg;
}

.photos {
  gap: 2.8rem 2.2rem;
}
.photos .print {
  margin-bottom: 1.3rem;
}
.photos article:nth-child(even) .print {
  rotate: 1.4deg;
}
.photos h3 {
  font-size: 1.5rem;
}
.photos h3 :deep(a) {
  color: inherit;
  text-decoration: none;
}
.photos h3 :deep(a:hover) {
  text-decoration: underline;
}
@media (min-width: 40rem) {
  .photos {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (min-width: 64rem) {
  .photos.of-3 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  /* An odd one out leads, across the top. */
  .photos.of-5 article:first-child {
    display: grid;
    grid-column: 1 / -1;
    grid-template-columns: 1.3fr 1fr;
    align-items: center;
    gap: 3rem;
  }
  .photos.of-5 article:first-child h3 {
    font-size: 2.3rem;
  }
}
</style>
