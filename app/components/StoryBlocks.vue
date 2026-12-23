<script setup lang="ts">
/** His sections, each drawn as what it is: steps are a road, documents are papers on a desk, countries are a map. */
const props = defineProps<{ blocks: Block[]; wide?: boolean }>();
const groups = computed(() => groupsOf(props.blocks));

/** A small drawing for a card, by what it's about. None is used twice on a page. */
const SCENES = [
  [/\bair\b|flight|airport|JKIA|perishable/i, "air"],
  [/china|guangzhou|1 CBM/i, "china"],
  [/vehicle|\bcars?\b|chassis|\bSUV/i, "car"],
  [/warehous|storage|stock|bonded/i, "store"],
  [/project|heavy|machinery|equipment|industrial/i, "project"],
  [/transit|\broad\b|truck|corridor|border|inland|delivery|Uganda/i, "road"],
  [/\bICD\b|gate|release|port\b|handover/i, "clearing"],
  [/\bsea\b|ocean|container|vessel|\bLCL\b|\bFCL\b|shipment|ship/i, "ocean"],
  [/document|customs|dut(y|ies)|KRA|entry|invoice|permit|file|founder|compliance/i, "customs"],
] as const;
type Scene = (typeof SCENES)[number][1];
const scenes = computed(() => {
  const used = new Set<Scene>();
  return groups.value.map(({ block, kind }) => {
    if (kind !== "scenes") return [];
    const found = named(block).map(({ name: title, text }) => {
      const scene = [title, text].flatMap((words) => SCENES.filter(([is, name]) => is.test(words) && !used.has(name))).at(0)?.[1];
      if (scene) used.add(scene);
      return scene;
    });
    // All of them or none, so a row always lines up.
    if (found.every(Boolean)) return found;
    for (const scene of found) if (scene) used.delete(scene);
    return [];
  });
});

const steps = ({ items, steps: list, cards }: Block) => items || list || (cards || []).map(({ title, body = "" }) => ({ title, body }));
const answers = ({ faq, cards = [] }: Block) => faq || cards.map(({ title, body }) => ({ question: title, answer: body || "" }));
/** The desk's colours take turns. */
const desks = computed(() => {
  let n = 0;
  return groups.value.map(({ kind }) => (kind === "sheets" ? ["teal", "plum", "rust"][n++ % 3] : undefined));
});
/** What a section still holds once its main thing is drawn. */
const left = ({ block, rest, kind }: Group, without: Array<keyof Block>) => {
  const main = Object.fromEntries(Object.entries(block).filter(([key]) => !["title", "eyebrow", "id", "level", "paragraphs", "body", ...without].includes(key))) as Block;
  return [...(Object.keys(main).some((key) => key !== "type") ? [main] : []), ...(kind === "figures" ? rest.map((it) => (it.title || !isTerms(it.items) ? it : { ...it, items: undefined })) : rest)];
};
const picked = ref<Country>("UG");
</script>

<template>
  <div class="sections">
    <template v-for="(group, index) in groups" :key="index">
      <section v-if="group.kind === 'questions'" :id="group.block.id" class="site-container questions">
        <h2><InlineText :text="group.block.title || ''" /></h2>
        <div>
          <p v-for="text in group.block.paragraphs" :key="text" class="body"><InlineText :text="text" /></p>
          <FaqList :items="answers(group.block)" />
          <ContentBlocks v-if="group.rest.length" class="after" :blocks="group.rest" />
        </div>
      </section>

      <section v-else-if="group.kind === 'road'" :id="group.block.id" class="site-container process">
        <div class="middle">
          <p v-if="group.block.eyebrow" class="eyebrow">{{ group.block.eyebrow }}</p>
          <h2><InlineText :text="group.block.title || ''" /></h2>
          <p v-for="text in group.block.paragraphs" :key="text"><InlineText :text="text" /></p>
        </div>
        <StoryRoad :steps="steps(group.block)" />
        <ContentBlocks class="narrow" :blocks="left(group, ['items', 'steps', 'cards', 'ordered'])" />
      </section>

      <section v-else-if="group.kind === 'figures'" :id="group.block.id" class="site-container support">
        <div>
          <h2><InlineText :text="group.block.title || ''" /></h2>
          <p v-for="text in group.block.paragraphs" :key="text" class="body"><InlineText :text="text" /></p>
          <ul class="crates">
            <li v-for="card in group.block.cards" :key="card.title"><strong>{{ card.title }}</strong><span v-for="line in card.body?.split('\n')" :key="line">{{ line }}</span></li>
          </ul>
        </div>
        <div>
          <dl v-for="it in group.rest.filter(({ title, items }) => !title && isTerms(items))" :key="it.items?.[0]">
            <div v-for="term in terms(it.items)" :key="term.name">
              <dt>{{ term.name }}</dt>
              <dd><InlineText :text="term.text" /></dd>
            </div>
          </dl>
          <ContentBlocks class="after" :blocks="left(group, ['cards'])" />
        </div>
      </section>

      <CoverageMap v-else-if="group.kind === 'map'" :id="group.block.id" v-model:picked="picked" class="region wavy wavy-end" :eyebrow="group.block.eyebrow" :title="group.block.title" :countries="[]">
        <ContentBlocks class="after" :blocks="[{ title: '', paragraphs: group.block.paragraphs }]" />
        <ul class="towns">
          <li v-for="term in named(group.block)" :key="term.name" :class="{ here: picked === countryOf(term.name) }">
            <component :is="group.block.cards ? 'h3' : 'div'">
              <button v-if="countryOf(term.name)" type="button" :aria-pressed="picked === countryOf(term.name)" @click="picked = countryOf(term.name)!" @pointerenter="(e) => e.pointerType === 'mouse' && (picked = countryOf(term.name)!)">{{ term.name }}</button>
              <strong v-else>{{ term.name }}</strong>
            </component>
            <p><InlineText :text="term.text" /></p>
          </li>
        </ul>
        <ContentBlocks class="after" :blocks="left(group, ['items', 'cards'])" />
      </CoverageMap>

      <section v-else-if="group.kind === 'sheets'" :id="group.block.id" class="desk wavy wavy-end" :class="desks[index]">
        <div class="site-container">
          <div class="middle">
            <p v-if="group.block.eyebrow" class="eyebrow">{{ group.block.eyebrow }}</p>
            <h2><InlineText :text="group.block.title || ''" /></h2>
            <p v-for="text in group.block.paragraphs" :key="text"><InlineText :text="text" /></p>
          </div>
          <ul v-if="group.block.cards || isTerms(group.block.items)" class="papers">
            <li v-for="term in named(group.block)" :key="term.name">
              <h3><InlineText :text="term.name" /></h3>
              <p v-for="line in term.text.split('\n')" :key="line"><InlineText :text="line" /></p>
              <ul v-if="group.block.cards?.find(({ title }) => title === term.name)?.items" class="on-paper">
                <li v-for="item in group.block.cards.find(({ title }) => title === term.name)?.items" :key="item"><InlineText :text="item" /></li>
              </ul>
            </li>
          </ul>
          <div v-else class="checklist"><ContentBlocks :blocks="[{ items: group.block.items }]" /></div>
          <ContentBlocks class="narrow" :blocks="left(group, ['items', 'cards'])" />
        </div>
      </section>

      <section v-else-if="group.kind === 'scenes' && scenes[index]?.length" :id="group.block.id" class="site-container scenes">
        <div class="middle">
          <p v-if="group.block.eyebrow" class="eyebrow">{{ group.block.eyebrow }}</p>
          <h2><InlineText :text="group.block.title || ''" /></h2>
          <p v-for="text in group.block.paragraphs" :key="text"><InlineText :text="text" /></p>
        </div>
        <ul :class="`of-${scenes[index]!.length}`">
          <li v-for="(card, at) in named(group.block)" :key="card.name">
            <DrawnScene :name="scenes[index]![at]!" />
            <div>
              <h3><InlineText :text="card.name" /></h3>
              <p v-for="line in card.text.split('\n')" :key="line"><InlineText :text="line" /></p>
              <ul v-if="card.items" class="on-paper"><li v-for="item in card.items" :key="item"><InlineText :text="item" /></li></ul>
            </div>
          </li>
        </ul>
        <ContentBlocks class="narrow" :blocks="left(group, ['cards', 'items'])" />
      </section>

      <section v-else :id="group.block.id" class="site-container flow" :class="{ wide: wide || group.block.table || group.block.cards }">
        <div v-if="group.block.title" class="head">
          <p v-if="group.block.eyebrow" class="eyebrow">{{ group.block.eyebrow }}</p>
          <h2><InlineText :text="group.block.title" /></h2>
        </div>
        <ContentBlocks :wide="wide || !!group.block.cards" :blocks="[{ ...group.block, title: undefined, eyebrow: undefined, id: undefined }, ...group.rest]" />
      </section>
    </template>
  </div>
</template>

<style scoped>
.sections {
  overflow-x: clip;
}
.body {
  max-width: 42em;
  margin-top: 1.2rem;
  font-size: 1.1rem;
}
.sections > .site-container {
  padding-block: clamp(3rem, 6vw, 5.5rem);
}
.narrow {
  max-width: 46rem;
  margin-inline: auto;
}
.middle + .narrow {
  margin-top: 0;
}
.papers + .narrow,
.checklist + .narrow,
ul + .narrow {
  margin-top: 2.5rem;
}
.after {
  margin-top: 2rem;
}

.questions,
.flow:not(.wide) {
  display: grid;
  gap: 1.8rem;
}
.wide .head {
  margin-bottom: 1.8rem;
}
@media (min-width: 64rem) {
  .questions,
  .flow:not(.wide) {
    grid-template-columns: 1fr 1.4fr;
    gap: 5rem;
  }
  .questions h2,
  .flow:not(.wide) .head {
    position: sticky;
    top: 7.5rem;
    align-self: start;
  }
  .flow:not(.wide) > :only-child {
    grid-column: 1 / -1;
  }
}

.process .middle {
  margin-bottom: 0;
}

/* Figures painted on containers. */
.support {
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
  .support {
    grid-template-columns: 1fr 1fr;
    gap: 6rem;
  }
  .support > div:first-child {
    position: sticky;
    top: 7.5rem;
    align-self: start;
  }
}

/* Papers laid out on the desk. */
.desk {
  margin-block: clamp(1rem, 3vw, 2.5rem);
  padding-block: clamp(5rem, 9vw, 8rem);
  background: linear-gradient(in oklch, #3c9f9b, #267a7c);
  color: white;
}
.plum {
  background: linear-gradient(in oklch, #6f5a92, #4b3a66);
}
.rust {
  background: linear-gradient(in oklch, #c9553c, #a83c33);
}
.desk .narrow :deep(:is(.content-text, h3)) {
  color: inherit;
}
.papers {
  display: grid;
  gap: 1.5rem;
}
.papers > li,
.checklist {
  --lean: -1.6deg;
  position: relative;
  border: 2.5px solid var(--ink);
  border-radius: 4px 7px 5px 8px;
  padding: 2.6rem 1.6rem 2rem;
  background: #fffdf8;
  color: var(--ink);
}
.papers > li {
  rotate: var(--lean);
  transition:
    rotate 0.35s cubic-bezier(0.3, 1.6, 0.5, 1),
    translate 0.35s cubic-bezier(0.3, 1.6, 0.5, 1);
}
.papers > li:nth-child(even) {
  --lean: 1.3deg;
}
.papers > li:nth-child(3n) {
  --lean: 2.2deg;
}
.papers > li:nth-child(4n) {
  --lean: -2.4deg;
}
.papers > li::before,
.checklist::before {
  position: absolute;
  top: 1.1rem;
  left: 1.6rem;
  width: 4.5rem;
  height: 0.6rem;
  border-radius: 4px 7px 5px 6px;
  background: #ff8f70;
  content: "";
}
.papers > li:nth-child(3n + 2)::before {
  background: #f6a93c;
}
.papers > li:nth-child(3n)::before {
  background: #6f8bea;
}
.papers h3 {
  margin-bottom: 0.5rem;
}
.papers p {
  overflow-wrap: anywhere;
}
.checklist {
  max-width: 48rem;
  margin-inline: auto;
}
.on-paper {
  display: grid;
  gap: 0.4rem;
  margin-top: 0.8rem;
  padding-left: 1.1rem;
  list-style: disc;
}
@media (hover: hover) {
  .papers > li:hover {
    z-index: 1;
    rotate: 0deg;
    translate: 0 -10px;
  }
}
@media (min-width: 40rem) {
  .papers {
    grid-template-columns: 1fr 1fr;
  }
}
@media (min-width: 64rem) {
  .papers {
    grid-template-columns: repeat(6, 1fr);
    gap: 1.8rem 1.5rem;
  }
  .papers > li {
    grid-column: span 2;
  }
  /* Two or one left over share the last row. */
  .papers > li:nth-last-child(2):nth-child(3n + 1),
  .papers > li:nth-last-child(1):nth-child(3n + 2) {
    grid-column: span 3;
  }
  .papers > li:last-child:nth-child(3n + 1) {
    grid-column: span 6;
  }
}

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
.towns :is(button, strong) {
  min-height: 2.2rem;
  font-family: var(--font-story);
  font-size: 1.3rem;
  font-weight: 400;
  line-height: 1.25;
  text-align: left;
}
.towns button {
  cursor: pointer;
}

.scenes > ul {
  display: grid;
  gap: 1.5rem;
}
.scenes > ul > li {
  border-radius: 2rem;
  padding: 1.2rem clamp(1.3rem, 2.4vw, 2rem) 1.8rem;
  background: linear-gradient(in oklch, #ffdcb8, #fff1df);
}
.scenes > ul > li:nth-child(2) {
  background: linear-gradient(in oklch, #ffcfc2, #fff0ea);
}
.scenes > ul > li:nth-child(3) {
  background: linear-gradient(in oklch, #c9ebe4, #f0f8ef);
}
.scenes > ul > li:nth-child(4) {
  background: linear-gradient(in oklch, #dcd5f3, #f6f1fb);
}
.scenes .scene {
  width: min(100%, 24rem);
  margin: 0 auto 0.8rem;
}
.scenes h3 {
  font-size: 1.5rem;
}
.scenes li p {
  margin-top: 0.5rem;
}
@media (min-width: 52rem) {
  .scenes > ul:is(.of-2, .of-4) {
    grid-template-columns: 1fr 1fr;
  }
  .scenes > ul.of-3 {
    grid-template-columns: repeat(3, 1fr);
  }
}
@media (max-width: 39.99rem) {
  .desk {
    padding-block: 4rem;
  }
  .papers {
    gap: 1rem;
  }
  .papers > li {
    padding: 1.9rem 1.2rem 1.1rem;
  }
  .papers > li::before {
    top: 0.8rem;
    left: 1.2rem;
  }
  .scenes .scene {
    width: 12rem;
    margin-bottom: 0.3rem;
  }
}
</style>
