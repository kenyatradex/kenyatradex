<script setup lang="ts">
/**
 * The harbour at work: the giraffe takes the containers off the ship one at a time and sets each on a truck, the truck
 * leaves and the other backs in. Its neck only reaches the near pile, so when that's gone the hippo noses the ship along
 * and it takes the other. When the ship is unloaded the hippo sees it out and brings it back full.
 * Lengths are the drawing's own (1600 by 1000); where things start is in art/scenes.mjs.
 */
type Point = [number, number];
const scene = useTemplateRef("scene");

const NECK: Point = [1276, 570];
const HEAD: Point = [1160, 250];
/** The end of the plank in its teeth, where the rope is tied. */
const MOUTH: Point = [955, 292];
const HOOK: Point = [955, 350];
/** From the hook down to the top of a container. */
const SLING = 54;
const SHORT = 58;
const CRATES = [
  { name: "crate-a", drawn: [963, 618] as Point, aboard: [963, 618] as Point },
  { name: "crate-b", drawn: [963, 544] as Point, aboard: [963, 544] as Point },
  { name: "crate-c", drawn: [955, 404] as Point, aboard: [963, 470] as Point },
  { name: "crate-d", drawn: [805, 618] as Point, aboard: [805, 618] as Point },
  { name: "crate-e", drawn: [805, 544] as Point, aboard: [805, 544] as Point },
  { name: "crate-f", drawn: [805, 470] as Point, aboard: [805, 470] as Point },
];
/** Top one first. */
const PILES = [[2, 1, 0], [5, 4, 3]];
/** How far the ship comes along to bring the second pile where the first was. */
const ALONG = 158;
const BED: Point = [1203, 860];
const TRUCKS = ["a", "b"];
const AWAY = 780;
/** Out past the left edge of the window, which may be further than the drawing's. */
const OUT = -1240;
const out = () => {
  const box = scene.value?.el?.getBoundingClientRect();
  return OUT - (box?.width ? (Math.max(0, box.left) / box.width) * 1600 : 0);
};

const rad = Math.PI / 180;
const spin = ([x, y]: Point, turn: number): Point => [x * Math.cos(turn * rad) - y * Math.sin(turn * rad), x * Math.sin(turn * rad) + y * Math.cos(turn * rad)];
/** It's on skates: as the neck comes back over the truck, the whole giraffe rolls back with it. */
const roll = (neck: number) => Math.max(0, neck) * 3.2;
/** Where the head and the rope are when the neck has turned this far. The head stays nearly level. */
const reach = (neck: number) => {
  const [hx, hy] = spin([HEAD[0] - NECK[0], HEAD[1] - NECK[1]], neck);
  const [mx, my] = spin([MOUTH[0] - HEAD[0], MOUTH[1] - HEAD[1]], neck * 0.25);
  const head: Point = [NECK[0] + hx + roll(neck), NECK[1] + hy];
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
const now = { neck: 0, rope: SHORT, free: 1, follow: 0, ship: 0, hippo: 1, a: 0, b: AWAY, dip: 0 };
const place: Array<"ship" | "hook" | "a" | "b" | "delivered"> = ["ship", "ship", "hook", "ship", "ship", "ship"];

const { go, rest, move, show, part } = useStage(scene, [1600, 1000], now, { story: work, draw, pace: (name) => (name === "neck" || name === "rope" ? 1 - bliss : 1) });
/** How far it has forgotten its work: it stops for as long as it's being petted. */
let bliss = 0;
let sway = 0;

async function swap(truck: "a" | "b") {
  const next = truck === "a" ? "b" : "a";
  await go(truck, AWAY, 2.3, setOff);
  place.forEach((at, index) => at === truck && (place[index] = "delivered"));
  await go(next, 0, 2.8, pullUp);
  return next as "a" | "b";
}

async function work() {
  let truck: Promise<"a" | "b"> = Promise.resolve("a");
  for (;;) {
    for (const pile of PILES) {
      if (pile !== PILES[0]) await Promise.all([go("neck", OVER_SHIP, 2), go("ship", ALONG, 3)]);
      for (const index of pile) {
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
        await go("dip", 5, 0.12, pullUp);
        await go("dip", 0, 0.3);
        truck = rest(0.35).then(() => swap(waiting));
        await go("rope", SHORT, 1.3);
        void go("free", 1, 0.5);
      }
    }
    void go("neck", 0, 2);
    await truck;
    await go("hippo", -1, 0.5);
    const far = out();
    await go("ship", far, (8 * far) / OUT);
    place.fill("ship");
    await go("hippo", 1, 0.1);
    await go("ship", 0, (8 * far) / OUT);
  }
}

let swing = 0;
let speed = 0;
let mouthWas = MOUTH[0];
let mouthSpeed = 0;

function draw(dt: number, clock: number) {
  const swell = Math.sin(clock * 1.7) * 5;
  bliss += ((scene.value?.petted === "head" ? 1 : 0) - bliss) * Math.min(1, dt * 4);
  if (bliss < 0.001) bliss = 0;
  sway += ((scene.value?.loved === "head" ? 1 : 0) - sway) * Math.min(1, dt * 4);
  const nod = Math.sin(clock * 1.5) * 0.5 * now.free + Math.sin(clock * 3.6) * 1.3 * sway;
  const { head, mouth } = reach(now.neck + nod);
  move("giraffe", roll(now.neck + nod), 0);
  move("neck", roll(now.neck + nod), 0, `rotate(${(now.neck + nod).toFixed(3)}deg)`);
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
  move("sling", hook[0] - HOOK[0], hook[1] - HOOK[1], hang);

  move("ship", now.ship, swell);
  const hippo = part("hippo")?.style;
  if (hippo) {
    hippo.translate = `${(now.ship / 16).toFixed(3)}% 0`;
    hippo.scale = `${now.hippo.toFixed(3)} 1`;
  }
  CRATES.forEach(({ name, drawn, aboard }, index) => {
    const at = place[index]!;
    show(name, at !== "delivered");
    if (at === "delivered") return;
    const [x, top] =
      at === "ship" ? [aboard[0] + now.ship, aboard[1] + swell] : at === "hook" ? [hook[0], hook[1] + SLING] : [BED[0] + now[at], BED[1] + now.dip];
    move(name, x - drawn[0], top - drawn[1], at === "hook" ? hang : "");
  });
  for (const name of TRUCKS as Array<"a" | "b">) {
    show(`truck-${name}`, true);
    move(`truck-${name}`, now[name], now[name] ? 0 : now.dip);
    for (const wheel of [0, 1, 2]) {
      show(`wheel-${name}${wheel}`, true);
      move(`wheel-${name}${wheel}`, now[name], 0, `rotate(${(now[name] / 21 / rad).toFixed(1)}deg)`);
    }
  }
}
</script>

<template>
  <DrawnScene ref="scene" name="hero" eager />
</template>
