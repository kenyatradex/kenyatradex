<script setup lang="ts">
type Link = { label: string; href: string; external?: boolean };
type Card = {
  title: string;
  body?: string;
  items?: string[];
  links?: Link[];
  href?: string;
  image?: string;
  imageAlt?: string;
  logos?: Array<{ image: string; imageAlt: string }>;
};
const props = defineProps<{ cards: Card[]; wide?: boolean }>();

/** Article cards open with short lines (category, date, minutes) before the text. */
const parts = (card: Card) => {
  const lines = (card.body || "").split("\n");
  return card.image && lines.length > 2
    ? { meta: lines.slice(0, -1), body: lines.at(-1)! }
    : { meta: [], body: card.body || "" };
};

/** What the cards say decides how they're drawn. */
const look = computed(() => {
  const all = (test: (card: Card) => unknown) => props.cards.every(test);
  if (all((card) => card.href)) return "yard";
  if (all((card) => card.image)) return "photos";
  if (
    props.cards.length > 2 &&
    all(({ title, body, items }) => title.length < 13 && (body || "").length < 45 && !items)
  )
    return "plates";
  return props.wide ? "panels" : "rows";
});
</script>

<template>
  <div class="cards" :class="[look, `of-${cards.length}`]">
    <article v-for="card in cards" :key="card.title">
      <NuxtImg
        v-if="card.image"
        :src="card.image"
        :alt="card.imageAlt || ''"
        width="720"
        height="450"
        loading="lazy"
        class="photo"
      />
      <p v-if="card.logos" class="logos">
        <img v-for="logo in card.logos" :key="logo.image" :src="logo.image" :alt="logo.imageAlt" loading="lazy" />
      </p>
      <h3>
        <NuxtLink v-if="card.href" :to="card.href"><InlineText :text="card.title" /></NuxtLink>
        <InlineText v-else :text="card.title" />
      </h3>
      <div v-if="card.body || card.items?.length || card.links?.length" class="content-text">
        <p v-if="parts(card).meta.length" class="meta">
          <span v-for="line in parts(card).meta" :key="line">{{ line }}</span>
        </p>
        <p v-if="card.body"><InlineText :text="parts(card).body" /></p>
        <ul v-if="card.items?.length" class="list-disc space-y-1 pl-5">
          <li v-for="item in card.items" :key="item"><InlineText :text="item" /></li>
        </ul>
        <p v-if="card.links?.length" class="mt-2 flex flex-wrap gap-x-5">
          <a
            v-for="link in card.links"
            :key="link.href + link.label"
            :href="link.href"
            :target="link.external ? '_blank' : undefined"
            :rel="link.external ? 'noopener' : undefined"
            >{{ link.label }}</a
          >
        </p>
      </div>
    </article>
  </div>
</template>

<style scoped>
.cards {
  display: grid;
}
h3 {
  font-size: 1.2rem;
  font-weight: 800;
  letter-spacing: -0.015em;
  line-height: 1.2;
}
.logos {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
}
.logos img {
  width: auto;
  height: 3rem;
}

.meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.2rem 1rem;
  margin-bottom: 0.5rem;
  color: var(--color-ink);
  font-size: 0.875rem;
  font-weight: 700;
}

/* A line on the manifest. */
.rows article {
  display: grid;
  gap: 0.4rem 2rem;
  border-top: 2px solid var(--color-ink);
  padding-block: 1.1rem;
}
@media (min-width: 40rem) {
  .rows article {
    grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
  }
}

.panels {
  gap: 1.75rem;
}
.panels article {
  border-top: 5px solid currentColor;
  padding-top: 1rem;
}
.panels h3 {
  margin-bottom: 0.5rem;
  font-size: 1.35rem;
}
@media (min-width: 40rem) {
  .panels {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (min-width: 48rem) {
  :is(.panels, .photos).of-3,
  .yard.of-9 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
@media (min-width: 64rem) {
  .panels.of-4 {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.photos {
  gap: 2.25rem 1.75rem;
}
.photo {
  width: 100%;
  margin-bottom: 1rem;
  aspect-ratio: 8 / 5;
  object-fit: cover;
}
.photos h3 {
  margin-bottom: 0.4rem;
  font-size: 1.35rem;
}
.photos h3 :deep(a) {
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
  .photos {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  /* An odd one out leads, across the top. */
  .photos.of-5 article:first-child {
    display: grid;
    grid-column: 1 / -1;
    grid-template: auto 1fr / 1.4fr 1fr;
    column-gap: 2.5rem;
  }
  .photos.of-5 article:first-child .photo {
    grid-row: 1 / 3;
    margin: 0;
  }
  .photos.of-5 article:first-child h3 {
    font-size: 2rem;
  }
  .photos.of-5 {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

/* Containers: small ones for a word and a line, big ones stacked in the yard for the services. */
:is(.plates, .yard) article {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 1rem;
  border: solid rgb(10 16 48 / 0.4);
  border-width: 5px 5px 8px;
  padding: 1rem 1.1rem;
  background:
    repeating-linear-gradient(
      90deg,
      rgb(255 255 255 / 0.09) 0 6px,
      transparent 6px 14px,
      rgb(10 16 48 / 0.12) 14px 17px,
      rgb(10 16 48 / 0.04) 17px 26px
    ),
    var(--paint);
  color: var(--words, var(--color-ink));
}
:is(.plates, .yard) .content-text {
  color: inherit;
  font-weight: 600;
  line-height: 1.4;
}
:is(.plates, .yard) h3 {
  font-family: var(--font-paint);
  font-size: clamp(1.7rem, 3vw, 2.3rem);
  font-weight: 900;
  font-stretch: 75%;
  letter-spacing: -0.01em;
  line-height: 1;
}
article:nth-child(5n + 1) {
  --paint: #c8121c;
  --words: #fff;
}
article:nth-child(5n + 2) {
  --paint: #ffc21a;
}
article:nth-child(5n + 3) {
  --paint: #24408f;
  --words: #fff;
}
article:nth-child(5n + 4) {
  --paint: #f4f3ee;
}
article:nth-child(5n + 5) {
  --paint: #ff8a3d;
}
.plates {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 3px;
}
@media (min-width: 48rem) {
  .plates.of-4 {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
  .plates.of-3 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
.plates h3 {
  font-size: clamp(1.4rem, 2.2vw, 1.9rem);
}

.yard {
  gap: 3px;
}
.yard article {
  min-height: 9rem;
}
.yard h3 a {
  color: inherit;
  text-decoration: none;
}
/* The whole container is the link. */
.yard h3 a::after {
  position: absolute;
  inset: -5px -5px -8px;
  content: "";
}
.yard h3 a:focus-visible {
  outline: none;
}
.yard h3 a:focus-visible::after {
  outline: 4px solid var(--color-ink);
  outline-offset: 3px;
}
.yard article:has(a:focus-visible) {
  z-index: 2;
}
@media (min-width: 40rem) {
  .yard {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (min-width: 64rem) {
  .yard {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .yard article {
    min-height: 12rem;
    padding: 1.3rem 1.5rem;
  }
}
/* The crane picks up the one you point at. */
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .yard article {
    transition: transform 0.35s cubic-bezier(0.2, 0.7, 0.2, 1);
  }
  .yard article::before {
    position: absolute;
    right: -5px;
    bottom: calc(100% + 5px);
    left: -5px;
    height: 0.6rem;
    background: linear-gradient(#ffcf3f 45%, #d98f00 45%);
    content: "";
    opacity: 0;
    transition: opacity 0.2s;
  }
  .yard article:hover {
    z-index: 1;
    transform: translateY(-0.9rem);
  }
  .yard article:hover::before {
    opacity: 1;
  }
}

/* The same few words come on what cargo there carries: air waybill tags, file tabs, road signs, cartons. */
:global(.sky .plates article) {
  border: 0;
  border-radius: 0.9rem 0.9rem 0 0;
  padding-top: 2.6rem;
  background:
    radial-gradient(circle at 50% 1.35rem, #9fd0ff 0 0.5rem, transparent 0.55rem),
    linear-gradient(var(--color-ink) 0 0) 0 100% / 100% 0.4rem no-repeat,
    #fff;
  color: var(--color-ink);
}
:global(.sky .plates) {
  gap: 0.75rem;
}
:global(.customs .plates article) {
  border: 0;
  border-top: 0.6rem solid var(--color-ink);
  background: #ffe08a;
  color: var(--color-ink);
}
:global(.road .plates article) {
  border: 0;
  border-radius: 0.6rem;
  background: #0b6f3a;
  box-shadow:
    inset 0 0 0 4px #0b6f3a,
    inset 0 0 0 7px white;
  padding: 1.4rem 1.4rem 1.3rem;
  color: white;
}
:global(.road .plates) {
  gap: 0.6rem;
}
:global(.store .plates article) {
  border: 0;
  background:
    linear-gradient(90deg, transparent 42%, rgb(255 255 255 / 0.32) 42% 58%, transparent 58%),
    linear-gradient(rgb(10 16 48 / 0.14) 0 0) 0 100% / 100% 0.45rem no-repeat,
    #dcae74;
  color: var(--color-ink);
}
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .photos .photo {
    transition: transform 0.6s cubic-bezier(0.2, 0.7, 0.2, 1);
  }
  .photos article:hover .photo {
    transform: scale(1.025);
  }
}

/* In the yard, each container is set down as you reach it. */
@supports (animation-timeline: view()) {
  @media (min-width: 64rem) and (prefers-reduced-motion: no-preference) {
    .yard article {
      animation: set-down linear backwards;
      animation-range: entry 0% entry 90%;
      animation-timeline: view();
    }
  }
}
@keyframes set-down {
  from {
    translate: 0 -2.5rem;
  }
}
</style>
