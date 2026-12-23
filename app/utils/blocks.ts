/** His pages are lists of blocks. What a block says decides how it's drawn (StoryBlocks.vue). */
export type Link = { label: string; href: string; external?: boolean };
export type Card = {
  title: string;
  body?: string;
  items?: string[];
  links?: Link[];
  href?: string;
  image?: string;
  imageAlt?: string;
  logos?: Array<{ image: string; imageAlt: string }>;
};
export type Block = {
  type?: string;
  title?: string;
  eyebrow?: string;
  id?: string;
  level?: number;
  body?: string;
  paragraphs?: string[];
  items?: string[];
  ordered?: boolean;
  steps?: string[];
  cards?: Card[];
  table?: { head: string[]; rows: string[][] };
  faq?: Array<{ question: string; answer: string }>;
  links?: Link[];
  image?: string;
  imageAlt?: string;
  note?: string;
};
export type Kind = "questions" | "figures" | "road" | "map" | "sheets" | "scenes" | "related" | "flow";
export type Group = { block: Block; rest: Block[]; kind: Kind };

export const isLinkRow = (text: string) => /^[^[\n]{0,40}(\[[^\]]+\]\([^)\s]+\)( \| |$)){3,}$/.test(text);
/** Several very short lines in a row are facts, not paragraphs. */
export const isFact = (text: string) => text.length < 48 && !/[[\n]/.test(text);

/** "**Name:** what about it" in two. */
export const terms = (items: string[] = []) =>
  items.map((item) => {
    const [, name = "", text = item] = item.match(/^\*\*([^*]+?):?\*\*\s*(?:[:–—-]\s+)?([\s\S]*)$/) || [];
    return { name, text };
  });
export const isTerms = (items: string[] = []) => items.length > 0 && items.every((item) => /^\*\*[^*]+\*\*/.test(item));

const COUNTRIES = [
  [/Uganda|Kampala/, "UG"],
  [/Rwanda|Kigali/, "RW"],
  [/Burundi|Bujumbura/, "BI"],
  [/DRC|Congo/, "CD"],
  [/South Sudan|Juba/, "SS"],
  [/Tanzania/, "TZ"],
] as const;
export type Country = (typeof COUNTRIES)[number][1] | "KE";
export const countryOf = (name: string): Country | undefined => COUNTRIES.find(([is]) => is.test(name))?.[1] || (/Kenya|Nairobi|Mombasa/.test(name) ? "KE" : undefined);

/** The named things in a block, whether he wrote them as a list or as cards. */
export const named = (block: Block) => (block.cards ? block.cards.map(({ title, body = "", items }) => ({ name: title, text: body, items })) : terms(block.items).map((term) => ({ ...term, items: undefined as string[] | undefined })));

export const isPlates = (cards: Card[] = []) => cards.length > 2 && cards.every(({ title, body, items, href, image }) => title.length < 13 && (body || "").length < 60 && !items && !href && !image);
export const isRoad = ({ title = "", ordered, items = [] }: Block) => ordered || /\b(process|workflow)\b|\bworks$|\bsteps?\b/i.test(title) || (items.length > 2 && items.every((item) => /^\*\*Step/.test(item)));

function kindOf(block: Block): Kind {
  const { title = "", cards = [], items = [] } = block;
  if (block.faq?.length || (cards.length && /questions|FAQs?$/i.test(title))) return "questions";
  if (new Set(named(block).map(({ name }) => countryOf(name)).filter((code) => code && code !== "KE")).size > 2) return "map";
  if (isPlates(cards)) return "figures";
  if (cards.some(({ href, image, links }) => href || image || links?.length)) return "flow";
  if (isRoad(block) && (items.length || cards.length || block.steps?.length)) return "road";
  if (items.length > 2 && items.every((item) => item.startsWith("["))) return "related";
  if (/document|checklist|require|confirm|\bbefore\b|prepare|\bfile\b/i.test(title) && (cards.length > 1 || items.length > 2)) return "sheets";
  if ((cards.length > 1 && cards.length < 5) || (items.length > 1 && items.length < 5 && isTerms(items))) return "scenes";
  return "flow";
}

/** A block without a title, or with a smaller one, belongs to the section before it. */
export function groupsOf(blocks: Block[]): Group[] {
  const groups: Group[] = [];
  for (const block of blocks) {
    const last = groups.at(-1);
    if (last && (!block.title || (block.level || 2) > 2)) last.rest.push(block);
    else groups.push({ block, rest: [], kind: kindOf(block) });
  }
  return groups;
}
