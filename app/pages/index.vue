<script setup lang="ts">
/** The homepage, as a storybook harbour. */
definePageMeta({ content: () => ["pages", "home"] });

const page = await usePageContent("pages", "home");
useHead(getPageHead(page.value));

const blocks = computed(() => page.value?.blocks || []);
const named = (id: string) => blocks.value.find((block) => block.id === id);
const after = (id: string) => blocks.value[blocks.value.findIndex((block) => block.id === id) + 1];
const why = computed(() => page.value?.heroBlocks?.[0]);
const trust = computed(() => blocks.value[0]?.cards || []);
const founder = computed(() => named("founder-proof-title"));
const proof = computed(() => named("proof-title"));
const services = computed(() => named("services"));
const also = computed(() => after("services")?.paragraphs || []);
const coverage = computed(() => named("coverage"));
const faq = computed(() => named("faq"));
/** The two sections between the map and the questions. */
const reasons = computed(() => blocks.value.slice(blocks.value.findIndex(({ id }) => id === "coverage") + 1, blocks.value.findIndex(({ id }) => id === "faq")));
/** How to reach him, then the links to the port's and customs' systems. */
const tools = computed(() => blocks.value.find(({ title }) => title === "Free Client Tools"));
const contact = computed(() => blocks.value.slice(blocks.value.findIndex(({ id }) => id === "contact")).filter((block) => block !== tools.value));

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
</script>

<template>
  <div v-if="page" class="storybook" :data-content-id="page.id">
    <WhatsAppButton v-bind="page.whatsapp" />

    <section class="harbour">
      <div class="view"><HarbourScene /><DrawnScene name="shore" eager /></div>
      <div class="site-container words">
        <p class="eyebrow">{{ page.hero?.eyebrow }}</p>
        <h1>{{ page.hero?.heading }}</h1>
        <p class="actions">
          <a v-for="(link, index) in first" :key="link.label" class="inked" :class="{ plain: index }" :href="link.href" target="_blank" rel="noopener">{{ link.label }}</a>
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
          <li v-for="card in services.cards" :key="card.title" :class="sceneOf(card.href)">
            <DrawnScene v-if="sceneOf(card.href)" :name="sceneOf(card.href)" />
            <div class="label">
              <h3><NuxtLink :to="card.href || '/'">{{ card.title }}</NuxtLink></h3>
              <p>{{ card.body?.split("\n")[0] }}</p>
              <p class="more" aria-hidden="true">{{ card.body?.split("\n")[1] }}</p>
            </div>
          </li>
        </ul>
      </div>
      <LinkRow v-for="text in also" :key="text" class="also" :text="text" march />
    </section>

    <section v-if="founder" class="evening wavy wavy-end">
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

    <section v-if="why" :id="why.id" class="site-container why">
      <h2>{{ why.title }}</h2>
      <ContentBlocks :blocks="[{ items: why.items, links: why.links }]" />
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

    <CoverageMap v-if="coverage" :id="coverage.id" class="region wavy wavy-end" :eyebrow="coverage.eyebrow" :title="coverage.title" :countries="coverage.paragraphs || []" />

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

    <ToolTags v-if="tools" :block="tools" />

    <StoryContact :blocks="contact" :form="page.form" />
  </div>
</template>

<style scoped>
.storybook {
  margin-top: calc(var(--header-height) * -1);
  overflow-x: clip;
}
h1 {
  max-width: 12.5em;
  font-size: clamp(2.2rem, 10.4vw, 3.2rem);
  line-height: 1.04;
}
.more {
  color: #b3301f;
  font-weight: 800;
}

/* The harbour runs up onto a beach the colour of the page. */
.view .shore {
  margin-top: -3%;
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
  padding-top: calc(var(--header-height) + 3.5rem);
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
    /* As wide as the window, unless that would push the truck below it: then it keeps to the right and the sea goes on to the left. */
    --wide: max(60rem, 60vw, min(100vw, 148svh));
    display: block;
    height: max(var(--wide) * 0.676 + 7vw, 44rem);
  }
  .harbour .view {
    position: absolute;
    right: 0;
    bottom: 0;
    width: max(100%, 60rem);
    margin: 0;
  }
  .harbour .hero {
    width: min(100%, var(--wide));
    margin-left: auto;
  }
  h1 {
    max-width: 10.5em;
    font-size: clamp(2.3rem, 3.9vw, 4.4rem);
  }
  .words {
    padding-top: calc(var(--header-height) + clamp(3rem, 5.6vw, 5rem));
    padding-left: clamp(0.5rem, 1.5vw, 1.75rem);
  }
  /* One above the other, clear of the ship. */
  .actions {
    margin-top: 1.8vw;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.7rem;
  }
}
/* An upright tablet: the words go above the ship, not beside it. */
@media (min-width: 48rem) and (max-width: 63.99rem) and (orientation: portrait) {
  .harbour {
    height: 56rem;
  }
}
/* On a low window the WhatsApp button would sit on the truck, so the scene moves in from the corner. */
@media (min-width: 64rem) and (min-aspect-ratio: 7 / 5) {
  .harbour .hero {
    margin-right: max(0px, 13rem - var(--wide) * 0.131);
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
    margin-top: 0;
  }
}

.why {
  display: grid;
  gap: 1.8rem;
  padding-top: clamp(3.5rem, 6vw, 5.5rem);
}
@media (min-width: 64rem) {
  .why {
    grid-template-columns: 1fr 1.2fr;
    gap: 5rem;
  }
}
.trust {
  display: grid;
  gap: 2.5rem;
  padding-block: clamp(3rem, 5vw, 4.5rem) clamp(3.5rem, 6vw, 5.5rem);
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
</style>
