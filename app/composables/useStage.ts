/**
 * Runs a drawing's story: values that ease from one to the next, and a frame that places the parts by them. It rests while
 * the drawing is off screen, and never starts for people who've asked for less motion; they keep the finished picture.
 */
type Scene = { el: HTMLElement | null; on: boolean; petted?: string; loved?: string } | null;
type Ease = (t: number) => number;
type Move<Name> = { name: Name; from: number; to: number; at: number; for: number; ease: Ease; done: () => void };

export const soft: Ease = (t) => t * t * t * (t * (6 * t - 15) + 10);
export const setOff: Ease = (t) => t * t * (1.6 - 0.6 * t);
export const pullUp: Ease = (t) => 1 - (1 - t) ** 3;

export function useStage<T extends Record<string, number>>(
  scene: Readonly<Ref<Scene>>,
  size: [number, number],
  now: T,
  stage: { story: () => Promise<void>; draw: (dt: number, clock: number) => void; /** How fast a value is moving along just now, 1 being as told. */ pace?: (name: keyof T) => number },
) {
  type Name = keyof T;
  let moves: Array<Move<Name>> = [];
  let parts: Record<string, HTMLElement> = {};
  let clock = 0;
  let last = 0;
  let frame = 0;

  const go = (name: Name, to: number, seconds: number, ease = soft) =>
    new Promise<void>((done) => moves.push({ name, from: now[name]!, to, at: 0, for: seconds, ease, done }));
  /** Waits in the story's own time, so it waits while the drawing is out of sight too. */
  const rest = (seconds: number) => new Promise<void>((done) => moves.push({ name: "", from: 0, to: 0, at: 0, for: seconds, ease: soft, done }));
  /** Shifts a part, in the drawing's own lengths. */
  const move = (name: string, x: number, y: number, more = "") => {
    const style = parts[name]?.style;
    if (style) style.transform = `translate(${((x / size[0]) * 100).toFixed(3)}%, ${((y / size[1]) * 100).toFixed(3)}%) ${more}`;
  };
  const show = (name: string, visible: boolean) => {
    if (parts[name]) parts[name].style.visibility = visible ? "visible" : "hidden";
  };
  const part = (name: string) => parts[name];

  function tick(time: number) {
    const dt = Math.min(0.04, (time - last) / 1000 || 0.016);
    last = time;
    clock += dt;
    const finished = moves.filter((it) => {
      it.at = Math.min(it.for, it.at + dt * (it.name ? (stage.pace?.(it.name) ?? 1) : 1));
      if (it.name) now[it.name] = (it.from + (it.to - it.from) * it.ease(it.at / it.for)) as T[Name];
      return it.at === it.for;
    });
    moves = moves.filter((it) => !finished.includes(it));
    for (const it of finished) it.done();
    stage.draw(dt, clock);
    frame = requestAnimationFrame(tick);
  }

  onMounted(() => {
    const root = scene.value?.el;
    if (!root || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    parts = Object.fromEntries(
      [...root.querySelectorAll<HTMLElement>(":scope > .part")].map((it) => [[...it.classList].find((name) => name !== "part"), it]),
    );
    void stage.story();
    watch(
      () => scene.value?.on,
      (on) => {
        cancelAnimationFrame(frame);
        last = 0;
        if (on) frame = requestAnimationFrame(tick);
      },
      { immediate: true },
    );
  });
  onBeforeUnmount(() => {
    cancelAnimationFrame(frame);
    moves = [];
  });
  return { go, rest, move, show, part };
}
