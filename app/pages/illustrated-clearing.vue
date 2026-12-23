<script setup lang="ts">
/** An experiment: the clearing and forwarding page in the illustrated style. Same words, same data; kept out of search engines. The real one is [slug].html.vue. */
definePageMeta({ layout: "storybook", content: () => ["services", "clearing-forwarding"] });

const page = await usePageContent("services", "clearing-forwarding");
useHead(getPageHead(page.value));
useSeoMeta({ robots: "noindex, nofollow" });

const blocks = computed(() => page.value?.blocks || []);
const at = (title: RegExp) => blocks.value.findIndex((block) => title.test(block.title || ""));
const titled = (title: RegExp) => blocks.value[at(title)];
const after = (title: RegExp) => {
  const next = blocks.value[at(title) + 1];
  return next?.title ? undefined : next;
};
/** "**Name:** what about it" in two. */
const terms = (items?: string[]) =>
  (items || []).map((item) => {
    const [, name = "", text = item] = item.match(/^\*\*(.+?):?\*\*:?\s*([\s\S]*)$/) || [];
    return { name, text };
  });

const facts = computed(() => (blocks.value[0]?.paragraphs || []).filter((text) => !text.includes("](")));
const related = computed(() => (blocks.value[0]?.paragraphs || []).filter((text) => text.includes("](")));
const what = computed(() => titled(/^What is/));
const support = computed(() => titled(/^Licensed/));
const papers = computed(() => titled(/^Documents/));
const places = computed(() => titled(/^Regional destinations/));
const process = computed(() => titled(/process works$/));
const scenarios = computed(() => titled(/^Clearance scenarios/));
const stages = computed(() => titled(/^Clearing agents/));
const faq = computed(() => blocks.value.find((block) => block.faq?.length));
const sidebar = computed(() => page.value?.sidebar || []);

const SCENES = ["ocean", "clearing", "air", "road"] as const;
const HOURS = ["ocean", "customs", "store"] as const;
const SIDES = ["road", "customs"] as const;

const COUNTRIES = [
  [/^Uganda/, "UG"],
  [/^Rwanda/, "RW"],
  [/^Burundi/, "BI"],
  [/^Democratic/, "CD"],
  [/^South Sudan/, "SS"],
] as const;
const picked = ref<"UG" | "RW" | "BI" | "CD" | "SS" | "KE" | "TZ">("UG");
const codeOf = (name: string) => COUNTRIES.find(([is]) => is.test(name))?.[1] || "KE";
</script>

<template>
  <div v-if="page" class="service" :data-content-id="page.id">
    <WhatsAppButton v-bind="page.whatsapp" />

    <section class="gate-front wavy-end">
      <div class="site-container words">
        <p class="eyebrow">{{ page.hero?.eyebrow }}</p>
        <h1>{{ page.hero?.heading }}</h1>
        <p class="actions">
          <a v-for="(link, index) in page.hero?.actions" :key="link.label" class="inked" :class="{ plain: index }" :href="link.href" :target="link.external ? '_blank' : undefined" :rel="link.external ? 'noopener' : undefined">{{ link.label }}</a>
        </p>
      </div>
      <div class="view"><GateScene /></div>
    </section>

    <section class="site-container intro">
      <div>
        <p class="lead">{{ page.hero?.lead }}</p>
        <p v-for="line in page.hero?.paragraphs || []" :key="line" class="small"><InlineText :text="line" /></p>
      </div>
      <ul class="facts"><li v-for="fact in facts" :key="fact">{{ fact }}</li></ul>
    </section>

    <section v-if="what" :id="what.id" class="site-container what scroll-mt-20">
      <div class="middle">
        <h2>{{ what.title }}</h2>
        <p v-for="text in what.paragraphs" :key="text"><InlineText :text="text" /></p>
      </div>
      <ul>
        <li v-for="(card, index) in what.cards" :key="card.title">
          <DrawnScene :name="SIDES[index] || 'road'" />
          <h3>{{ card.title }}</h3>
          <p v-for="line in card.body?.split('\n')" :key="line">{{ line }}</p>
        </li>
      </ul>
      <p v-for="text in after(/^What is/)?.paragraphs" :key="text" class="join"><InlineText :text="text" /></p>
    </section>

    <section v-if="support" class="support">
      <div class="site-container">
        <div>
          <h2>{{ support.title }}</h2>
          <p v-for="text in support.paragraphs" :key="text" class="body"><InlineText :text="text" /></p>
          <ul class="crates">
            <li v-for="card in support.cards" :key="card.title"><strong>{{ card.title }}</strong><span>{{ card.body }}</span></li>
          </ul>
        </div>
        <dl>
          <div v-for="term in terms(after(/^Licensed/)?.items)" :key="term.name">
            <dt>{{ term.name }}</dt>
            <dd><InlineText :text="term.text" /></dd>
          </div>
        </dl>
      </div>
    </section>

    <section v-if="papers" class="desk wavy wavy-end">
      <div class="site-container">
        <div class="middle">
          <h2>{{ papers.title }}</h2>
          <p v-for="text in papers.paragraphs" :key="text"><InlineText :text="text" /></p>
        </div>
        <ul>
          <li v-for="term in terms(papers.items)" :key="term.name">
            <h3>{{ term.name }}</h3>
            <p><InlineText :text="term.text" /></p>
          </li>
        </ul>
        <p v-for="text in after(/^Documents/)?.paragraphs" :key="text" class="join"><InlineText :text="text" /></p>
      </div>
    </section>

    <section v-if="process" class="site-container process">
      <div class="middle"><h2>{{ process.title }}</h2></div>
      <StoryRoad :steps="process.items || []" />
    </section>

    <CoverageMap v-if="places" v-model:picked="picked" class="region wavy wavy-end" :title="places.title" :countries="[]">
      <p v-for="text in places.paragraphs" :key="text" class="body"><InlineText :text="text" /></p>
      <ul class="towns">
        <li v-for="term in terms(places.items)" :key="term.name" :class="{ here: picked === codeOf(term.name) }">
          <button type="button" :aria-pressed="picked === codeOf(term.name)" @click="picked = codeOf(term.name)" @pointerenter="(e) => e.pointerType === 'mouse' && (picked = codeOf(term.name))">{{ term.name }}</button>
          <p><InlineText :text="term.text" /></p>
        </li>
      </ul>
    </CoverageMap>

    <section v-if="scenarios" class="site-container scenarios">
      <div class="middle">
        <h2>{{ scenarios.title }}</h2>
        <p v-for="text in scenarios.paragraphs" :key="text"><InlineText :text="text" /></p>
      </div>
      <ul>
        <li v-for="(term, index) in terms(scenarios.items)" :key="term.name">
          <DrawnScene :name="SCENES[index] || 'ocean'" />
          <div><h3>{{ term.name }}</h3><p><InlineText :text="term.text" /></p></div>
        </li>
      </ul>
    </section>

    <section v-if="stages" class="day wavy wavy-end">
      <div class="site-container">
        <h2>{{ stages.title }}</h2>
        <p v-for="text in stages.paragraphs" :key="text" class="body"><InlineText :text="text" /></p>
        <ol>
          <li v-for="(term, index) in terms(stages.items)" :key="term.name">
            <DrawnScene :name="HOURS[index] || 'ocean'" />
            <h3>{{ term.name }}</h3>
            <p><InlineText :text="term.text" /></p>
          </li>
        </ol>
      </div>
    </section>

    <section v-if="faq" :id="faq.id" class="site-container questions scroll-mt-20">
      <h2>{{ faq.title }}</h2>
      <FaqList :items="faq.faq || []" />
    </section>
    <div class="site-container related"><LinkRow v-for="text in related" :key="text" :text="text" /></div>

    <StoryContact :blocks="sidebar.filter(({ title }) => title !== page?.form?.title)" :form="page.form" />
  </div>
</template>

<style scoped>
.service {
  margin-top: calc(var(--header-height) * -1);
  overflow-x: clip;
}
.body {
  max-width: 42em;
  margin-top: 1.2rem;
  font-size: 1.1rem;
}
.service :deep(p a) {
  font-weight: 700;
}

/* Afternoon at the gate */
.gate-front {
  position: relative;
  overflow: hidden;
  background: linear-gradient(in oklch, #bfe9ee, #fff0cf 55%, #ffd3b0 80%);
}
.words {
  position: relative;
  z-index: 1;
  padding-top: calc(var(--header-height) + 2.5rem);
}
h1 {
  max-width: 15em;
  font-size: clamp(2.1rem, 3.7vw, 4.4rem);
  line-height: 1.06;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin-top: 1.8rem;
}
.gate-front .view {
  width: 210vw;
  margin: 1rem 0 0 -52vw;
}
@media (min-width: 48rem) {
  .gate-front .view {
    width: max(100%, 64rem);
    margin: -7vw 0 0;
  }
}

.intro {
  display: grid;
  gap: 2.5rem;
  padding-block: clamp(4rem, 7vw, 6rem);
}
.facts {
  display: flex;
  flex-wrap: wrap;
  align-content: start;
  gap: 0.9rem;
}
/* Rubber-stamped on. */
.facts li {
  border: 3px solid #b3301f;
  border-radius: 0.5rem 0.8rem 0.4rem 0.7rem;
  padding: 0.45rem 1rem;
  color: #b3301f;
  font-weight: 800;
  rotate: -2deg;
}
.facts li:nth-child(even) {
  border-color: #1f716f;
  color: #1f716f;
  rotate: 1.5deg;
}
@media (min-width: 64rem) {
  .intro {
    grid-template-columns: 1.7fr 1fr;
    gap: 6rem;
  }
}

.what ul {
  display: grid;
  gap: 2rem;
}
.what li {
  border-radius: 2rem;
  padding: 1.6rem clamp(1.4rem, 3vw, 2.6rem) 2.2rem;
  background: linear-gradient(in oklch, #ffdcb8, #fff1df);
}
.what li:nth-child(2) {
  background: linear-gradient(in oklch, #ffcfc2, #fff0ea);
}
.what .scene {
  width: min(100%, 27rem);
  margin: 0 auto 1rem;
}
.what h3 {
  font-size: clamp(1.6rem, 2.4vw, 2.2rem);
}
.what li p {
  margin-top: 0.7rem;
}
.what li p:last-child {
  font-weight: 700;
}
.join {
  max-width: 44em;
  margin: 2.5rem auto 0;
  font-size: 1.1rem;
  text-align: center;
}
@media (min-width: 52rem) {
  .what ul {
    grid-template-columns: 1fr 1fr;
  }
}

.support {
  padding-block: clamp(4.5rem, 9vw, 8rem);
}
.support > div {
  display: grid;
  gap: 3rem;
}
.crates {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px;
  max-width: 30rem;
  margin-top: 2.5rem;
}
.crates li {
  --paint: #e2473d;
  display: grid;
  align-content: end;
  min-height: 8.2rem;
  border: 3px solid var(--ink);
  border-radius: 6px 9px 5px 8px;
  padding: 0.9rem 1.1rem;
  background:
    linear-gradient(transparent 0.55rem, var(--paint) 0 calc(100% - 0.55rem), transparent 0),
    repeating-linear-gradient(90deg, rgb(43 27 61 / 0.45) 0 2px, transparent 2px 1.1rem),
    var(--paint);
  line-height: 1.25;
}
.crates li:nth-child(1) { color: white; --paint: #c9342b; }
.crates li:nth-child(2) { --paint: #ffd873; }
.crates li:nth-child(3) { --paint: #8bdcd3; }
.crates li:nth-child(4) { --paint: #ffbfae; }
.crates strong {
  font-family: var(--font-story);
  font-size: 2.1rem;
  font-weight: 400;
  line-height: 1.1;
}
.crates span {
  font-weight: 700;
}
dl {
  display: grid;
  gap: 1.7rem;
}
dt {
  font-family: var(--font-story);
  font-size: 1.4rem;
  line-height: 1.25;
}
@media (min-width: 64rem) {
  .support > div {
    grid-template-columns: 1fr 1fr;
    gap: 6rem;
  }
  .support > div > div {
    position: sticky;
    top: 7.5rem;
    align-self: start;
  }
}

/* Papers laid out on the desk. */
.desk {
  padding-block: clamp(5rem, 10vw, 8.5rem);
  background: #2f8d8b linear-gradient(in oklch, #3c9f9b, #267a7c);
  color: white;
}
.desk :deep(.join a) {
  color: inherit;
}
.desk ul {
  display: grid;
  gap: 1.5rem;
}
.desk li {
  --lean: -1.6deg;
  position: relative;
  border: 2.5px solid var(--ink);
  border-radius: 4px 7px 5px 8px;
  padding: 2.6rem 1.6rem 2rem;
  background: #fffdf8;
  color: var(--ink);
  rotate: var(--lean);
  transition: rotate 0.35s cubic-bezier(0.3, 1.6, 0.5, 1), translate 0.35s cubic-bezier(0.3, 1.6, 0.5, 1);
}
.desk li:nth-child(even) { --lean: 1.3deg; }
.desk li:nth-child(3n) { --lean: 2.2deg; }
.desk li:nth-child(4) { --lean: -2.4deg; }
.desk li::before {
  position: absolute;
  top: 1.1rem;
  left: 1.6rem;
  width: 4.5rem;
  height: 0.6rem;
  border-radius: 4px 7px 5px 6px;
  background: #ff8f70;
  content: "";
}
.desk li:nth-child(3n + 2)::before { background: #f6a93c; }
.desk li:nth-child(3n)::before { background: #6f8bea; }
.desk h3 {
  margin-bottom: 0.5rem;
}
@media (hover: hover) {
  .desk li:hover {
    z-index: 1;
    rotate: 0deg;
    translate: 0 -10px;
  }
}
@media (min-width: 40rem) {
  .desk ul { grid-template-columns: 1fr 1fr; }
}
@media (min-width: 64rem) {
  .desk ul { grid-template-columns: repeat(3, 1fr); gap: 1.8rem 1.5rem; }
}

.process {
  padding-block: clamp(4.5rem, 9vw, 8rem);
}
.process .middle {
  margin-bottom: 0;
}

.region {
  --sea: #b5e4ee;
}
.region :deep(stop) { stop-color: #b5e4ee; }
.region :deep(.land) { fill: #cfe8bf; }
.region :deep(.country) { fill: #fff5e0; stroke: var(--ink); stroke-width: 2.5; }
.region :deep(.country.picked) { fill: #ffb08f; }
.region :deep(.inner) { padding-block: clamp(5rem, 9vw, 8rem); }
.towns {
  display: grid;
  gap: 0.5rem;
  margin: 1.8rem 0 0 -1.2rem;
}
.towns li {
  border-radius: var(--wonky);
  padding: 0.7rem 1.2rem 0.9rem;
  transition: background 0.25s;
}
.towns .here {
  background: #fffaf3;
}
.towns button {
  min-height: 2.2rem;
  font-family: var(--font-story);
  font-size: 1.3rem;
  line-height: 1.25;
  text-align: left;
  cursor: pointer;
}

.scenarios {
  padding-block: clamp(4.5rem, 9vw, 8rem);
}
.scenarios ul {
  display: grid;
  gap: 2.5rem 3rem;
}
.scenarios li {
  display: grid;
  align-items: center;
  gap: 0.5rem 1.5rem;
}
.scenarios h3 {
  margin-bottom: 0.4rem;
  font-size: 1.6rem;
}
@media (min-width: 40rem) {
  .scenarios li { grid-template-columns: 1fr 1fr; }
}
@media (min-width: 72rem) {
  .scenarios ul { grid-template-columns: 1fr 1fr; }
}

/* Before arrival, during clearance, after release: morning, noon and evening. */
.day {
  padding-block: clamp(5rem, 10vw, 8.5rem);
  background: linear-gradient(in oklch, #ffe3b3, #c9edf3 50%, #ffbfa6);
}
.day ol {
  display: grid;
  gap: 2.5rem;
  margin-top: 3rem;
}
.day .scene {
  max-width: 26rem;
  margin-bottom: 1.2rem;
}
.day h3 {
  margin-bottom: 0.4rem;
  font-size: 1.7rem;
}
@media (min-width: 52rem) {
  .day { background: linear-gradient(90deg in oklch, #ffe3b3, #c9edf3 50%, #ffbfa6); }
  .day ol { grid-template-columns: repeat(3, 1fr); }
}

.questions {
  display: grid;
  gap: 2.5rem;
  padding-block: clamp(4rem, 8vw, 7rem) 3rem;
}
@media (min-width: 64rem) {
  .questions { grid-template-columns: 1fr 1.3fr; gap: 5rem; }
}
.related {
  padding-bottom: clamp(3rem, 6vw, 5rem);
}
.related :deep(a) {
  border-radius: 2rem;
  box-shadow: inset 0 0 0 1.5px rgb(43 27 61 / 0.35);
}

/* On a phone the small drawings sit beside their words, so the page doesn't run on. */
@media (max-width: 39.99rem) {
  .intro,
  .support,
  .process,
  .scenarios {
    padding-block: 3rem;
  }
  .desk,
  .day,
  .region :deep(.inner) {
    padding-block: 4rem;
  }
  .service :deep(.middle) {
    margin-bottom: 1.6rem;
  }
  .what li {
    padding: 0.8rem 1.3rem 1.5rem;
  }
  .what .scene {
    width: 13rem;
    margin-bottom: 0.3rem;
  }
  .what ul,
  .desk ul,
  .scenarios ul {
    gap: 1rem;
  }
  .crates li {
    min-height: 6.4rem;
  }
  dl {
    gap: 1.2rem;
  }
  .desk li {
    padding: 1.9rem 1.2rem 1.1rem;
  }
  .desk li::before {
    top: 0.8rem;
    left: 1.2rem;
  }
  .scenarios li,
  .day li {
    display: grid;
    grid-template-columns: 7.5rem 1fr;
    align-items: center;
    gap: 0 1rem;
  }
  .day .scene {
    grid-row: 1 / 3;
    margin: 0;
  }
  .day h3 {
    align-self: end;
  }
  .day li p {
    align-self: start;
  }
  .day ol {
    gap: 1.5rem;
    margin-top: 1.8rem;
  }
  .scenarios h3,
  .day h3 {
    font-size: 1.35rem;
  }
}
</style>
