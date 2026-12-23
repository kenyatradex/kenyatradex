/**
 * The animals can be petted and the rest can be poked. Rest a hand on one and it shuts its eyes; click and it
 * leans in, with hearts. Click a truck, a cloud or the crab and it answers. Which parts are animals, and where, comes with
 * the drawing (art/render.mjs). Every answer starts and ends at rest and is added to whatever the part is already doing.
 */
export type Pets = { name: string; pets?: number[][]; glad?: object };
type Reply = [frames: string[], seconds: number];

/** The ones that lean into the hand. The others are aboard something, or HarbourScene.vue moves them. */
const LEANS = ["hippo", "monkey", "meerkat", "panda", "officer", "captain", "giraffe", "reader", "moon", "dolphin", "adrift", "pass-b", "ant-a", "ant-b", "ant-c"];
const NUZZLE: Reply = [["none", "rotate(1.6deg) scaleY(0.985)", "rotate(-1.2deg) scaleY(0.992)", "none"], 1.1];
const YAWN: Reply = [["none", "rotate(-24deg)", "rotate(-31deg)", "rotate(-29deg)", "rotate(3deg) scaleY(0.96)", "none"], 2.6];
const REPLIES: Array<[RegExp, Reply]> = [
  [/^(truck|tug|car|digger)/, [["none", "translateY(-1.6%)", "none", "translateY(-0.9%)", "none"], 0.55]],
  [/^(crate|parcels|stack|goods)/, [["none", "translateY(-2.4%) rotate(-3deg)", "translateY(0.2%) rotate(1deg)", "none"], 0.6]],
  [/^(plane|flyer)$/, [["none", "translate(1.5%, -4%) rotate(-90deg)", "translate(0, -7%) rotate(-180deg)", "translate(-1.5%, -4%) rotate(-270deg)", "rotate(-360deg)"], 1.5]],
  [/^cloud/, [["none", "scale(1.12, 0.86)", "scale(0.95, 1.08)", "scale(1.02, 0.98)", "none"], 0.9]],
  [/^crab$/, [["none", "translate(3%, -9%)", "translate(6%, 0)", "translate(9%, -9%)", "translate(12%, 0)", "translate(12%, 0)", "translate(12%, 0)", "translate(6%, -5%)", "none"], 2.6]],
  [/^gulls$/, [["none", "translate(5%, -9%)", "translate(11%, -14%)", "translate(6%, -7%)", "none"], 4]],
];
const replyOf = (name: string) => REPLIES.find(([which]) => which.test(name))?.[1];
const HEART = "M12 21C5 15 2 11 2 7.2A5 5 0 0 1 12 5a5 5 0 0 1 10 2.2C22 11 19 15 12 21Z";

export function usePetting(el: Readonly<Ref<HTMLElement | null>>, parts: () => Pets[], on: Readonly<Ref<boolean>>) {
  /** The one being petted. */
  const petted = ref<string>();
  /** The one that was just clicked, for as long as it leans in. */
  const loved = ref<string>();
  /** Someone's hand is near, so the petted faces are worth fetching. */
  const near = ref(false);
  const busy = new Set<string>();
  let still = false;
  let letGo: ReturnType<typeof setTimeout>;
  let enough: ReturnType<typeof setTimeout>;

  const find = (name: string) => el.value?.querySelector<HTMLElement>(`.part.${CSS.escape(name)}`);
  const inside = ({ left, top, width, height }: DOMRect, [x, y, w, h]: number[], px: number, py: number) => {
    const across = (px - left - (x! / 100) * width) / ((w! / 100) * width) - 0.5;
    const down = (py - top - (y! / 100) * height) / ((h! / 100) * height) - 0.5;
    return across * across + down * down < 0.25;
  };
  /** The animal under the hand. Its neck and body count as petting whoever has the face. */
  function animalAt(x: number, y: number) {
    for (const { name, pets, glad } of [...parts()].reverse()) {
      if (!pets) continue;
      const part = find(name);
      if (part?.style.visibility === "hidden") continue;
      const box = part?.getBoundingClientRect();
      if (box && pets.some((where) => inside(box, where, x, y))) return glad ? name : "head";
    }
  }
  function thingAt(x: number, y: number) {
    for (const { name } of [...parts()].reverse()) {
      if (!replyOf(name)) continue;
      const part = find(name);
      const box = part?.style.visibility !== "hidden" && part?.querySelector("img")?.getBoundingClientRect();
      if (box && x > box.left && x < box.right && y > box.top && y < box.bottom) return name;
    }
  }

  async function answer(name: string, [frames, seconds]: Reply, key = name) {
    const part = find(name);
    if (!part || still || busy.has(key)) return;
    busy.add(key);
    await part.animate({ transform: frames }, { duration: seconds * 1000, easing: "ease-in-out", composite: "add" }).finished.catch(() => {});
    busy.delete(key);
  }
  async function nuzzle(name: string) {
    while (loved.value === name && LEANS.includes(name)) {
      if (still || busy.has(name)) return;
      await answer(name, NUZZLE);
    }
  }
  /** Over the whole page, so the menu and the edges of a card don't cover it. */
  function heart(x: number, y: number) {
    if (still) return;
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("class", "heart");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = `<path d="${HEART}"/>`;
    svg.style.left = `${x}px`;
    svg.style.top = `${y}px`;
    document.body.append(svg);
    const drift = (Math.random() - 0.5) * 50;
    svg
      .animate(
        [
          { transform: "translate(-50%, -50%) scale(0)", opacity: 1 },
          { transform: `translate(calc(-50% + ${drift * 0.4}px), -170%) scale(1) rotate(${drift * 0.4}deg)`, opacity: 1, offset: 0.35 },
          { transform: `translate(calc(-50% + ${drift}px), -420%) scale(0.8) rotate(${-drift * 0.3}deg)`, opacity: 0 },
        ],
        { duration: 1500, easing: "ease-out" },
      )
      .finished.catch(() => {})
      .then(() => svg.remove());
  }
  function stroke(name: string, held = 700) {
    clearTimeout(letGo);
    letGo = setTimeout(() => (petted.value = undefined), held);
    petted.value = name;
  }
  function love(name: string, x: number, y: number) {
    clearTimeout(enough);
    enough = setTimeout(() => (loved.value = undefined), 1800);
    if (loved.value !== name) {
      loved.value = name;
      void nuzzle(name);
    }
    [0, 130, 280].forEach((wait, index) => setTimeout(() => heart(x + (index - 1) * 14, y), wait));
  }

  onMounted(() => {
    const scene = el.value;
    if (!scene || !parts().some(({ name, pets }) => pets || replyOf(name))) return;
    still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const card = scene.closest<HTMLElement>("li");
    /** Words may lie over the drawing, and so does the navbar until the page is scrolled, so the whole page listens. */
    const area = card || document.documentElement;
    const home = scene.closest("section, footer");
    /** Over a button or a field the hand is there for that. A card is one big link, and still pettable. */
    const taken = (target: EventTarget | null) =>
      !card && target instanceof Element && (!!target.closest("a, button, input, textarea, select, label, iframe") || !(home?.contains(target) || (target.closest("header") && scrollY < 40)));
    /** Other drawings point the same hand, so each only takes back what it set. */
    let shape = "";
    const point = (to: string) => {
      if (card || to === shape) return;
      if (to || area.style.cursor === shape) area.style.cursor = to;
      shape = to;
    };
    let frame = 0;
    let hand: PointerEvent;
    let resting: ReturnType<typeof setInterval> | undefined;
    const leave = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      clearInterval(resting);
      point("");
    };
    const moved = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !on.value) return;
      near.value = true;
      hand = event;
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        clearInterval(resting);
        const { clientX: x, clientY: y, target } = hand;
        const animal = taken(target) ? undefined : animalAt(x, y);
        point(animal ? "grab" : !taken(target) && !card && thingAt(x, y) ? "pointer" : "");
        if (!animal) return;
        stroke(animal);
        // A hand left lying on it is still a hand on it.
        resting = setInterval(() => (animalAt(x, y) === animal ? stroke(animal) : leave()), 500);
      });
    };
    const pressed = (event: PointerEvent) => {
      if (!on.value || taken(event.target)) return;
      near.value = true;
      const { clientX: x, clientY: y } = event;
      const animal = animalAt(x, y);
      if (animal) {
        stroke(animal, 2200);
        love(animal, x, y);
        if (animal === "hippo") void answer("snout", YAWN);
      }
      const thing = !card && thingAt(x, y);
      if (thing) void answer(thing, replyOf(thing)!);
    };
    area.addEventListener("pointermove", moved);
    area.addEventListener("pointerleave", leave);
    area.addEventListener("pointerdown", pressed);
    onBeforeUnmount(() => {
      leave();
      clearTimeout(letGo);
      clearTimeout(enough);
      area.removeEventListener("pointermove", moved);
      area.removeEventListener("pointerleave", leave);
      area.removeEventListener("pointerdown", pressed);
    });
  });
  return { petted, loved, near };
}
