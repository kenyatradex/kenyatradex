<script setup lang="ts">
/** The customs gate: a truck pulls up, its papers are stamped, the bar goes up and it's on its way. The next one is behind it. */
const scene = useTemplateRef("scene");
const AWAY = 1400;
const BEHIND = -1200;
const WHEEL = 26;
type Truck = "a" | "b";
const now = { a: 0, b: BEHIND, arm: 0, stamp: 0, mark: 0 };

const { go, rest, move, show, part } = useStage(scene, [1600, 620], now, {
  async story() {
    now.mark = 0;
    let truck: Truck = "a";
    for (;;) {
      await rest(0.7);
      await go("stamp", 1, 0.35);
      await go("stamp", 0, 0.16, setOff);
      await rest(0.15);
      await go("stamp", 0.5, 0.4);
      void go("mark", 1, 0.45, pullUp);
      void go("stamp", 0, 0.5);
      await rest(0.35);
      await go("arm", 1, 1.1);
      const next: Truck = truck === "a" ? "b" : "a";
      const gone = go(truck, AWAY, 3.6, setOff);
      await rest(2.7);
      void go("mark", 0, 0.3);
      await Promise.all([gone, go("arm", 0, 0.9)]);
      now[truck] = BEHIND;
      await go(next, 0, 3.4, pullUp);
      truck = next;
    }
  },
  draw(_, clock) {
    for (const name of ["a", "b"] as Truck[]) {
      const x = now[name];
      show(`truck-${name}`, true);
      move(`truck-${name}`, x, Math.sin(clock * 22) * 0.8);
      for (const wheel of [0, 1, 2]) {
        show(`wheel-${name}${wheel}`, true);
        move(`wheel-${name}${wheel}`, x, 0, `rotate(${((x / WHEEL) * 57.3).toFixed(1)}deg)`);
      }
    }
    move("arm", 0, 0, `rotate(${(now.arm * 74).toFixed(2)}deg)`);
    move("stamp", 0, now.stamp * -22, `rotate(${(now.stamp * -8).toFixed(2)}deg)`);
    move("mark", 0, 0, `scale(${(now.mark * (1 + Math.sin(now.mark * Math.PI) * 0.25)).toFixed(3)})`);
    const officer = part("officer");
    if (officer) officer.style.transform = `translateY(${(Math.sin(clock * 2) * 0.25).toFixed(3)}%)`;
  },
});
</script>

<template>
  <DrawnScene ref="scene" name="gate" eager />
</template>
