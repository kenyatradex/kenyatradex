import { NuxtLink } from "#components";
import type { VNodeChild } from "vue";

/**
 * Content strings carry two marks only: **bold** and [text](address). A literal star is written \*. Everything else is plain
 * text, so nothing in the content can inject HTML.
 */
const MARKS = /(?<!\\)\*\*([\s\S]+?)(?<!\\)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
const plain = (value: string) => value.replace(/\\([*_`<>[\]|])/g, "$1");

function lines(value: string): VNodeChild[] {
  return plain(value)
    .split("\n")
    .flatMap((line, i) => (i ? [h("br"), line] : [line]));
}

function link(label: string, href: string) {
  return /^(\/(?!downloads\/)|#)/.test(href)
    ? h(NuxtLink, { to: href }, () => plain(label))
    : h("a", { href, ...(href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {}) }, plain(label));
}

export default defineComponent({
  name: "InlineText",
  props: { text: { type: String, required: true } },
  setup(props) {
    return () => {
      const out: VNodeChild[] = [];
      let at = 0;
      for (const match of props.text.matchAll(MARKS)) {
        out.push(...lines(props.text.slice(at, match.index)));
        out.push(match[1] ? h("strong", lines(match[1])) : link(match[2]!, match[3]!));
        at = match.index + match[0].length;
      }
      out.push(...lines(props.text.slice(at)));
      return out;
    };
  },
});
