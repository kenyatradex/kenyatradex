<script setup lang="ts">
/** An experiment: the homepage as a storybook harbour. Same words, same data; kept out of search engines. The real homepage is index.vue. */
definePageMeta({ content: () => ["pages", "home"] });

const page = await usePageContent("pages", "home");
useHead(getPageHead(page.value));
useSeoMeta({ robots: "noindex, nofollow" });

const blocks = computed(() => page.value?.blocks || []);
const named = (id: string) => blocks.value.find((block) => block.id === id);
const after = (id: string) => blocks.value[blocks.value.findIndex((block) => block.id === id) + 1];
const trust = computed(() => blocks.value[0]?.cards || []);
const founder = computed(() => named("founder-proof-title"));
const proof = computed(() => named("proof-title"));
const services = computed(() => named("services"));
const also = computed(() => after("services")?.paragraphs || []);
const coverage = computed(() => named("coverage"));
const faq = computed(() => named("faq"));
/** The two sections between the map and the questions. */
const reasons = computed(() => blocks.value.slice(blocks.value.findIndex(({ id }) => id === "coverage") + 1, blocks.value.findIndex(({ id }) => id === "faq")));
const contact = computed(() => blocks.value.slice(blocks.value.findIndex(({ id }) => id === "contact")));

const action = (match: string) => page.value?.hero?.actions?.filter(({ href }) => href.includes(match)).slice(0, 1) || [];
const first = computed(() => [...action("freight%20quote%20for"), ...action("Track%20BL")]);
const ways = computed(() =>
  (page.value?.hero?.items || []).map((item, index) => {
    const [, title = "", text = ""] = item.match(/^\*\*(.+?)\*\*\s*(.*)$/) || [];
    return { title, text, link: [undefined, ...action("duty-calculator"), ...action("Kampala")][index] };
  }),
);

const SCENES = {
  "/customs-clearance-kenya.html": "customs",
  "/clearing-forwarding.html": "clearing",
  "/ocean-freight.html": "ocean",
  "/air-freight.html": "air",
  "/overland-transport.html": "road",
  "/warehousing.html": "store",
  "/project-logistics.html": "project",
  "/vehicle-import-to-kenya.html": "car",
  "/shipping-from-china.html": "china",
} as const;
const sceneOf = (href?: string) => SCENES[href as keyof typeof SCENES];

/** Pointing at a card plays its little story again. */
const again = reactive<Record<string, number>>({});
const replay = (event: PointerEvent, href = "") => {
  if (event.pointerType === "mouse") again[href] = (again[href] || 0) + 1;
};
</script>

<template>
  <div v-if="page" class="storybook" :data-content-id="page.id">
    <WhatsAppButton v-bind="page.whatsapp" />

    <section class="harbour">
      <div class="view"><DrawnScene name="hero" eager /></div>
      <div class="site-container words">
        <p class="eyebrow">{{ page.hero?.eyebrow }}</p>
        <h1>{{ page.hero?.heading }}</h1>
        <p class="actions">
          <a v-for="(link, index) in first" :key="link.label" class="pill" :class="{ light: index }" :href="link.href" target="_blank" rel="noopener">{{ link.label }}</a>
        </p>
      </div>
    </section>

    <section class="site-container intro">
      <div>
        <p class="lead">{{ page.hero?.lead }}</p>
        <p v-for="line in page.hero?.paragraphs || []" :key="line" class="small"><InlineText :text="line" /></p>
      </div>
      <ul class="ways">
        <li v-for="way in ways" :key="way.title">
          <strong>{{ way.title }}</strong>
          <span>{{ way.text }}</span>
          <template v-if="way.link">
            <NuxtLink v-if="way.link.href.startsWith('/')" class="more" :to="way.link.href">{{ way.link.label }}</NuxtLink>
            <a v-else class="more" :href="way.link.href" target="_blank" rel="noopener">{{ way.link.label }}</a>
          </template>
        </li>
      </ul>
    </section>

    <section v-if="services" :id="services.id" class="services scroll-mt-20">
      <div class="site-container">
        <div class="middle">
          <p class="eyebrow">{{ services.eyebrow }}</p>
          <h2>{{ services.title }}</h2>
          <p v-for="text in services.paragraphs" :key="text">{{ text }}</p>
        </div>
        <ul class="shelf">
          <li v-for="card in services.cards" :key="card.title" :class="sceneOf(card.href)" @pointerenter="replay($event, card.href)">
            <DrawnScene v-if="sceneOf(card.href)" :key="again[card.href || '']" :name="sceneOf(card.href)" />
            <div class="label">
              <h3><NuxtLink :to="card.href || '/'">{{ card.title }}</NuxtLink></h3>
              <p>{{ card.body?.split("\n")[0] }}</p>
              <p class="more" aria-hidden="true">{{ card.body?.split("\n")[1] }}</p>
            </div>
          </li>
        </ul>
        <LinkRow v-for="text in also" :key="text" class="also" :text="text" />
      </div>
    </section>

    <section v-if="founder" class="evening">
      <div class="site-container">
        <div class="split">
          <div>
            <p class="eyebrow">{{ founder.eyebrow }}</p>
            <h2>{{ founder.title }}</h2>
          </div>
          <p v-for="text in founder.paragraphs" :key="text" class="lead"><InlineText :text="text" /></p>
        </div>
        <ul class="facts">
          <li v-for="card in founder.cards" :key="card.title"><h3>{{ card.title }}</h3><p>{{ card.body }}</p></li>
        </ul>
      </div>
      <div class="view"><DrawnScene name="night" /></div>
    </section>

    <section class="site-container trust">
      <div v-for="card in trust" :key="card.title">
        <p v-if="card.logos" class="logos"><NuxtImg v-for="logo in card.logos" :key="logo.image" :src="logo.image" :alt="logo.imageAlt" height="44" loading="lazy" /></p>
        <h3>{{ card.title }}</h3>
        <p>{{ card.body }}</p>
      </div>
    </section>

    <section v-if="proof" class="proof">
      <div class="site-container">
        <div class="middle">
          <p class="eyebrow">{{ proof.eyebrow }}</p>
          <h2>{{ proof.title }}</h2>
          <p v-for="text in proof.paragraphs" :key="text">{{ text }}</p>
        </div>
        <ul class="photos">
          <li v-for="card in proof.cards" :key="card.title">
            <NuxtImg v-if="card.image" :src="card.image" :alt="card.imageAlt || ''" width="800" height="560" loading="lazy" />
            <h3>{{ card.title }}</h3>
            <p>{{ card.body }}</p>
          </li>
        </ul>
      </div>
    </section>

    <CoverageMap v-if="coverage" :id="coverage.id" class="region" :eyebrow="coverage.eyebrow" :title="coverage.title" :countries="coverage.paragraphs || []" />

    <section class="site-container reasons">
      <div v-for="block in reasons" :key="block.title">
        <p v-if="block.eyebrow" class="eyebrow">{{ block.eyebrow }}</p>
        <h2>{{ block.title }}</h2>
        <p v-for="text in block.paragraphs" :key="text">{{ text }}</p>
        <ul>
          <li v-for="card in block.cards" :key="card.title"><h3>{{ card.title }}</h3><p>{{ card.body }}</p></li>
        </ul>
      </div>
    </section>

    <section v-if="faq" :id="faq.id" class="site-container questions scroll-mt-20">
      <div><p class="eyebrow">{{ faq.eyebrow }}</p><h2>{{ faq.title }}</h2></div>
      <FaqList :items="faq.faq || []" />
    </section>

    <section class="contact">
      <div class="site-container">
        <div><ContentBlocks :blocks="contact" /></div>
        <div id="quote-form" class="scroll-mt-28"><QuoteForm v-if="page.form" v-bind="page.form" class="form" /></div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.storybook {
  --ink: #2b1b3d;
  --soft: #5d4d70;
  --font-story: "Young Serif", Georgia, serif;
  margin-top: calc(var(--header-height) * -1);
  overflow-x: clip;
  background: #fffaf3;
  color: var(--ink);
}
.storybook :is(h1, h2, h3),
.storybook :deep(.section-title) {
  font-family: var(--font-story);
  font-weight: 400;
  font-stretch: 100%;
  letter-spacing: -0.02em;
  text-wrap: balance;
}
h1 {
  max-width: 12.5em;
  font-size: clamp(2.2rem, 10.4vw, 3.2rem);
  line-height: 1.04;
}
h2,
.storybook :deep(.section-title) {
  max-width: 18em;
  font-size: clamp(2rem, 3.7vw, 3.5rem);
  line-height: 1.1;
}
h3 {
  font-size: 1.4rem;
  line-height: 1.2;
}
.eyebrow {
  margin-bottom: 0.7rem;
  font-weight: 700;
}
.lead {
  font-family: var(--font-story);
  font-size: clamp(1.25rem, 1.9vw, 1.7rem);
  line-height: 1.45;
}
.small {
  margin-top: 1rem;
  font-size: 0.95rem;
}
.pill {
  display: inline-flex;
  align-items: center;
  min-height: 3.1rem;
  border: 2.5px solid var(--ink);
  border-radius: 2rem 1.8rem 2.1rem 1.7rem;
  padding: 0.5rem 1.5rem;
  background: #ff8a69;
  box-shadow: 0 4px 0 var(--ink);
  font-weight: 800;
  text-decoration: none;
  transition: translate 0.15s, box-shadow 0.15s;
}
.pill.light {
  background: white;
}
.pill:hover {
  box-shadow: 0 2px 0 var(--ink);
  translate: 0 2px;
}
.more {
  color: #b3301f;
  font-weight: 800;
}

/* Morning over the harbour */
.harbour {
  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: linear-gradient(in oklch, #a9def0, #d8eef0 38%, #ffe9cf 62%, #ffcdb9 80%);
}
.words {
  position: relative;
  z-index: 1;
  padding-top: calc(var(--header-height) + 2.5rem);
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin-top: 2rem;
}
.harbour .view {
  order: 2;
  width: 205vw;
  margin: -2.5rem 0 0 -100vw;
}
@media (min-width: 48rem) {
  .harbour {
    display: block;
    height: max(60vw, 38rem);
  }
  .harbour .view {
    position: absolute;
    right: 0;
    bottom: 0;
    width: max(100%, 60rem);
    margin: 0;
  }
  h1 {
    max-width: 10.5em;
    font-size: clamp(2.3rem, 4.15vw, 5.4rem);
  }
  .words {
    padding-top: calc(var(--header-height) + 1.6vw);
  }
  .actions {
    margin-top: 1.8vw;
  }
}
@media (min-width: 48rem) and (max-width: 70rem) {
  .actions {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.7rem;
  }
}

.intro {
  display: grid;
  gap: 3rem;
  padding-block: clamp(4rem, 8vw, 7rem);
}
.ways {
  display: grid;
  gap: 1.5rem;
}
.ways li {
  display: grid;
  gap: 0.2rem;
  border-left: 5px solid #ff8a69;
  border-radius: 4px;
  padding-left: 1.2rem;
}
.ways li:nth-child(2) {
  border-color: #f6a93c;
}
.ways li:nth-child(3) {
  border-color: #2f9d9a;
}
.ways strong {
  font-family: var(--font-story);
  font-size: 1.35rem;
  font-weight: 400;
}
@media (min-width: 64rem) {
  .intro {
    grid-template-columns: 1.4fr 1fr;
    gap: 6rem;
  }
}

.middle {
  display: grid;
  justify-items: center;
  margin-bottom: 3rem;
  text-align: center;
}
.middle > p:last-child {
  max-width: 44em;
  margin-top: 1rem;
  font-size: 1.1rem;
}
.services {
  padding-bottom: clamp(4rem, 8vw, 7rem);
}
.shelf {
  display: grid;
  gap: 1.25rem;
}
.shelf li {
  position: relative;
  overflow: hidden;
  border-radius: 1.6rem;
  background: linear-gradient(in oklch, var(--top), white 72%);
  box-shadow: 0 1px 0 rgb(43 27 61 / 0.1), 0 0.8rem 2rem -0.8rem rgb(43 27 61 / 0.22);
  transition: translate 0.25s, box-shadow 0.25s;
}
.shelf li:hover {
  box-shadow: 0 1px 0 rgb(43 27 61 / 0.1), 0 1.4rem 2.6rem -0.8rem rgb(43 27 61 / 0.32);
  translate: 0 -4px;
}
.shelf .scene {
  margin: 1.2rem 0.6rem 0;
}
.shelf .label {
  padding: 0.6rem 1.6rem 1.6rem;
}
.shelf h3 {
  font-size: 1.6rem;
}
.shelf a {
  color: inherit;
  text-decoration: none;
}
.shelf a::after {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  content: "";
}
.shelf a:focus-visible {
  outline: none;
}
.shelf a:focus-visible::after {
  outline: 3px solid var(--ink);
  outline-offset: -5px;
}
.shelf .more {
  margin-top: 0.5rem;
}
.customs, .china { --top: #ffd9cc; }
.clearing, .project { --top: #ffeab5; }
.ocean, .air { --top: #c5ebf3; }
.road { --top: #ffdcb8; }
.store { --top: #dcefcd; }
.car { --top: #d9dffc; }
@media (min-width: 40rem) {
  .shelf {
    grid-template-columns: repeat(2, 1fr);
  }
}
@media (min-width: 64rem) {
  .shelf {
    grid-template-columns: repeat(3, 1fr);
    gap: 1.5rem;
  }
}
.also {
  margin-top: 2.5rem;
}
.also :deep(a) {
  border-radius: 2rem;
  background: #fff;
  box-shadow: inset 0 0 0 1.5px rgb(43 27 61 / 0.35);
}
.also :deep(a:hover) {
  background: var(--ink);
}

.evening {
  overflow: hidden;
  padding-top: clamp(4rem, 8vw, 7rem);
  background: linear-gradient(in oklch, #2b1b4d, #4a3277 60%, #7a4a8c);
  color: #fff5e6;
}
.split {
  display: grid;
  gap: 2rem;
}
.evening .lead {
  align-self: end;
}
.facts {
  display: grid;
  gap: 2rem;
  margin-top: 3.5rem;
}
.facts h3 {
  margin-bottom: 0.5rem;
  color: #ffd873;
}
.evening .view {
  width: max(100%, 56rem);
  margin-top: -1rem;
}
@media (min-width: 48rem) {
  .facts {
    grid-template-columns: repeat(2, 1fr);
  }
}
@media (min-width: 64rem) {
  .split {
    grid-template-columns: 1.1fr 1fr;
    gap: 5rem;
  }
  .facts {
    grid-template-columns: repeat(4, 1fr);
  }
  .evening .view {
    margin-top: -3rem;
  }
}

.trust {
  display: grid;
  gap: 2.5rem;
  padding-block: clamp(3.5rem, 6vw, 5.5rem);
}
.trust h3 {
  margin-bottom: 0.4rem;
}
.trust p {
  white-space: pre-line;
}
.logos {
  display: flex;
  gap: 0.8rem;
  margin-bottom: 0.8rem;
}
.logos img {
  width: auto;
  height: 2.75rem;
}
@media (min-width: 40rem) {
  .trust {
    grid-template-columns: repeat(2, 1fr);
  }
}
@media (min-width: 64rem) {
  .trust {
    grid-template-columns: repeat(4, 1fr);
  }
}

.proof {
  padding-block: clamp(4rem, 8vw, 7rem);
  background: linear-gradient(in oklch, #ffe9d2, #fffaf3);
}
.photos {
  display: grid;
  gap: 2rem;
}
.photos img {
  width: 100%;
  margin-bottom: 1.2rem;
  border: 3px solid var(--ink);
  border-radius: 1.5rem 1.2rem 1.6rem 1.1rem;
  aspect-ratio: 10 / 7;
  object-fit: cover;
}
.photos h3 {
  margin-bottom: 0.4rem;
}
@media (min-width: 48rem) {
  .photos {
    grid-template-columns: repeat(3, 1fr);
  }
}

/* The same map, in this page's hand. */
.region {
  --sea: #b5e4ee;
}
.region :deep(stop) {
  stop-color: #b5e4ee;
}
.region :deep(.signs button) {
  border: 2.5px solid var(--ink);
  border-radius: 2rem 1.8rem 2.1rem 1.7rem;
  background: white;
  box-shadow: 0 3px 0 var(--ink);
  color: var(--ink);
  font-family: inherit;
  font-size: 1.05rem;
  font-weight: 700;
  font-stretch: 100%;
}
.region :deep(.signs button[aria-pressed="true"]) {
  background: #ffd873;
}
.region :deep(.land) {
  fill: #cfe8bf;
}
.region :deep(.country) {
  fill: #fff5e0;
  stroke: var(--ink);
  stroke-width: 2.5;
}
.region :deep(.country.picked) {
  fill: #ffb08f;
}

.reasons {
  display: grid;
  gap: 1.5rem;
  padding-block: clamp(4rem, 8vw, 7rem);
}
.reasons > div {
  border-radius: 2rem;
  padding: clamp(1.6rem, 4vw, 3.5rem);
  background: #dcefcd;
}
.reasons > div:first-child {
  background: #d4effa;
}
.reasons h2 {
  font-size: clamp(1.8rem, 2.8vw, 2.6rem);
}
.reasons h2 + p {
  margin-top: 1rem;
}
.reasons ul {
  display: grid;
  gap: 1.4rem;
  margin-top: 2rem;
}
.reasons h3 {
  margin-bottom: 0.2rem;
}
@media (min-width: 64rem) {
  .reasons {
    grid-template-columns: repeat(2, 1fr);
  }
}

.questions {
  display: grid;
  gap: 2.5rem;
  padding-bottom: clamp(4rem, 8vw, 7rem);
}
@media (min-width: 64rem) {
  .questions {
    grid-template-columns: 1fr 1.3fr;
    gap: 5rem;
  }
}
.questions :deep(:is(h3)) {
  font-family: inherit;
  letter-spacing: 0;
}

.contact {
  padding-block: clamp(4rem, 8vw, 7rem);
  background: linear-gradient(in oklch, #ffcdb9, #ffe3bf);
}
.contact > div {
  display: grid;
  gap: 3rem;
}
.form {
  border: 3px solid var(--ink);
  border-radius: 1.8rem 1.5rem 1.9rem 1.4rem;
  padding: clamp(1.4rem, 3vw, 2.4rem);
  background: white;
  box-shadow: 0 8px 0 var(--ink);
}
@media (min-width: 64rem) {
  .contact > div {
    grid-template-columns: 1fr 1.05fr;
    gap: 5rem;
  }
}
</style>
