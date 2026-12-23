<script setup lang="ts">
/**
 * The harbour at work: the giraffe takes the containers off the ship one at a time and sets each on a truck, the truck
 * leaves and the other backs in; when the ship is unloaded the hippo sees it out and brings it back full.
 * Lengths are the drawing's own (1600 by 1000); where things start is in art/scenes.mjs.
 */
type Point = [number, number];
const scene = useTemplateRef("scene");

const NECK: Point = [1276, 570];
const HEAD: Point = [1160, 250];
const MOUTH: Point = [1036, 298];
/** From the hook down to the top of a container. */
const SLING = 54;
const SHORT = 58;
const CRATES = [
  { name: "crate-a", drawn: [963, 618] as Point, aboard: [963, 618] as Point },
  { name: "crate-b", drawn: [963, 544] as Point, aboard: [963, 544] as Point },
  { name: "crate-c", drawn: [1036, 404] as Point, aboard: [963, 470] as Point },
];
const BED: Point = [1203, 860];
const TRUCKS = ["a", "b"];
const AWAY = 600;
const OUT = -1240;

const rad = Math.PI / 180;
const spin = ([x, y]: Point, turn: number): Point => [x * Math.cos(turn * rad) - y * Math.sin(turn * rad), x * Math.sin(turn * rad) + y * Math.cos(turn * rad)];
/** Where the head and the mouth are when the neck has turned this far. The head stays nearly level. */
const reach = (neck: number) => {
  const [hx, hy] = spin([HEAD[0] - NECK[0], HEAD[1] - NECK[1]], neck);
  const [mx, my] = spin([MOUTH[0] - HEAD[0], MOUTH[1] - HEAD[1]], neck * 0.25);
  const head: Point = [NECK[0] + hx, NECK[1] + hy];
  return { head, mouth: [head[0] + mx, head[1] + my] as Point };
};
/** How far the neck turns to bring the mouth over a place. */
const over = (x: number) => {
  let [low, high] = [-45, 45];
  for (let i = 0; i < 30; i++) {
    const middle = (low + high) / 2;
    if (reach(middle).mouth[0] < x) low = middle;
    else high = middle;
  }
  return low;
};
const OVER_SHIP = over(CRATES[0]!.aboard[0]);
const OVER_TRUCK = over(BED[0]);
const ropeTo = (neck: number, top: number) => top - SLING - reach(neck).mouth[1];

/** Everything that moves. `follow` is how much the hook rides the swell with the ship, `free` how freely the load swings. */
const now = { neck: 0, rope: 52, free: 1, follow: 0, ship: 0, hippo: 1, a: 0, b: AWAY, dip: 0 };
type Name = keyof typeof now;
const place: Array<"ship" | "hook" | "a" | "b" | "delivered"> = ["ship", "ship", "hook"];

const soft = (t: number) => t * t * t * (t * (6 * t - 15) + 10);
const start = (t: number) => t * t * (1.6 - 0.6 * t);
const stop = (t: number) => 1 - (1 - t) ** 3;
type Move = { name: Name; from: number; to: number; at: number; for: number; ease: (t: number) => number; done: () => void };
let moves: Move[] = [];
const go = (name: Name, to: number, seconds: number, ease = soft) =>
  new Promise<void>((done) => moves.push({ name, from: now[name], to, at: 0, for: seconds, ease, done }));
const rest = (seconds: number) => go("dip", now.dip, seconds);

async function swap(truck: "a" | "b") {
  const next = truck === "a" ? "b" : "a";
  await go(truck, AWAY, 2.3, start);
  place.forEach((at, index) => at === truck && (place[index] = "delivered"));
  await go(next, 0, 2.8, stop);
  return next as "a" | "b";
}

async function work() {
  let truck: Promise<"a" | "b"> = Promise.resolve("a");
  for (;;) {
    for (const index of [2, 1, 0]) {
      if (place[index] !== "hook") {
        await go("neck", OVER_SHIP, 1.7);
        await Promise.all([go("rope", ropeTo(OVER_SHIP, CRATES[index]!.aboard[1]), 1), go("free", 0, 0.8), go("follow", 1, 0.8)]);
        await rest(0.25);
        place[index] = "hook";
        await Promise.all([go("rope", SHORT, 1.2), go("follow", 0, 1)]);
      }
      const waiting = await truck;
      await Promise.all([go("free", 1, 0.5), go("neck", OVER_TRUCK, 2.2)]);
      await Promise.all([go("rope", ropeTo(OVER_TRUCK, BED[1]), 1.9), go("free", 0, 1.6)]);
      place[index] = waiting;
      await go("dip", 5, 0.12, stop);
      await go("dip", 0, 0.3);
      truck = rest(0.35).then(() => swap(waiting));
      await go("rope", SHORT, 1.3);
      void go("free", 1, 0.5);
    }
    void go("neck", 0, 2);
    await truck;
    await go("hippo", -1, 0.5);
    await go("ship", OUT, 8);
    place.fill("ship");
    await go("hippo", 1, 0.1);
    await go("ship", 0, 8);
  }
}

let parts: Record<string, HTMLElement> = {};
const move = (name: string, x: number, y: number, more = "") => {
  const style = parts[name]?.style;
  if (style) style.transform = `translate(${(x / 16).toFixed(3)}%, ${(y / 10).toFixed(3)}%) ${more}`;
};
let swing = 0;
let speed = 0;
let mouthWas = MOUTH[0];
let mouthSpeed = 0;
let clock = 0;
let last = 0;
let frame = 0;

function draw(time: number) {
  const dt = Math.min(0.04, (time - last) / 1000 || 0.016);
  last = time;
  clock += dt;
  const finished = moves.filter((it) => {
    it.at = Math.min(it.for, it.at + dt);
    now[it.name] = it.from + (it.to - it.from) * it.ease(it.at / it.for);
    return it.at === it.for;
  });
  moves = moves.filter((it) => !finished.includes(it));
  for (const it of finished) it.done();

  const swell = Math.sin(clock * 1.7) * 5;
  const nod = Math.sin(clock * 1.5) * 0.5 * now.free;
  const { head, mouth } = reach(now.neck + nod);
  move("neck", 0, 0, `rotate(${(now.neck + nod).toFixed(3)}deg)`);
  move("head", head[0] - HEAD[0], head[1] - HEAD[1], `rotate(${((now.neck + nod) * 0.25).toFixed(3)}deg)`);

  // The load is a pendulum hung from the mouth.
  const was = mouthSpeed;
  mouthSpeed = (mouth[0] - mouthWas) / dt;
  mouthWas = mouth[0];
  speed += (-(mouthSpeed - was) / dt * 0.05 - swing * 14 - speed * 2.6) * dt;
  swing = Math.max(-9, Math.min(9, swing + speed * dt));
  const angle = swing * now.free;
  const length = now.rope + swell * now.follow;
  const hook: Point = [mouth[0] + Math.sin(angle * rad) * length, mouth[1] + Math.cos(angle * rad) * length];
  const hang = `rotate(${(-angle).toFixed(3)}deg)`;
  move("rope", mouth[0] - MOUTH[0], mouth[1] - MOUTH[1], `${hang} scaleY(${(length / 100).toFixed(4)})`);
  move("sling", hook[0] - 1036, hook[1] - 350, hang);

  move("ship", now.ship, swell);
  if (parts.hippo) {
    parts.hippo.style.translate = `${(now.ship / 16).toFixed(3)}% 0`;
    parts.hippo.style.scale = `${now.hippo.toFixed(3)} 1`;
  }
  CRATES.forEach(({ name, drawn, aboard }, index) => {
    const at = place[index]!;
    if (parts[name]) parts[name].style.visibility = at === "delivered" ? "hidden" : "";
    if (at === "delivered") return;
    const [x, top] =
      at === "ship" ? [aboard[0] + now.ship, aboard[1] + swell] : at === "hook" ? [hook[0], hook[1] + SLING] : [BED[0] + now[at], BED[1] + now.dip];
    move(name, x - drawn[0], top - drawn[1], at === "hook" ? hang : "");
  });
  for (const name of TRUCKS as Array<"a" | "b">) {
    move(`truck-${name}`, now[name], now[name] ? 0 : now.dip);
    for (const wheel of [0, 1, 2]) move(`wheel-${name}${wheel}`, now[name], 0, `rotate(${(now[name] / 21 / rad).toFixed(1)}deg)`);
  }
  frame = requestAnimationFrame(draw);
}

onMounted(() => {
  const root = scene.value?.el;
  if (!root || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  parts = Object.fromEntries([...root.querySelectorAll<HTMLElement>(":scope > .part")].map((part) => [[...part.classList].find((name) => name !== "part"), part]));
  for (const [name, part] of Object.entries(parts)) if (/^(truck|wheel)-b/.test(name)) part.style.visibility = "visible";
  void work();
  watch(
    () => scene.value?.on,
    (on) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (on) frame = requestAnimationFrame(draw);
    },
    { immediate: true },
  );
});
onBeforeUnmount(() => {
  cancelAnimationFrame(frame);
  moves = [];
});
</script>

<template>
  <DrawnScene ref="scene" name="hero" eager />
</template>
