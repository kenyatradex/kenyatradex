import { PerspectiveCamera, PCFShadowMap, NoToneMapping, Scene, WebGLRenderer } from "three";

/**
 * A canvas that follows its box, draws only while it's on screen and moving, and frees the GPU when it's done. Throws when
 * the browser has no WebGL or would draw it in software, so the caller keeps the drawn version.
 */
export function createStage(canvas: HTMLCanvasElement) {
  // Asked on a spare canvas first: three writes errors to the console when it can't start.
  const probe = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  if (!probe) throw new Error("No WebGL");
  probe.getExtension("WEBGL_lose_context")?.loseContext();

  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
    failIfMajorPerformanceCaveat: true,
  });
  renderer.toneMapping = NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.5, 600);
  let frame = 0;
  let last = 0;
  let visible = false;
  let sharpness = 1.75;
  let late = 0;
  let onFrame: (dt: number) => boolean = () => false;
  let onSize: (width: number, height: number) => void = () => {};

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, sharpness));
    renderer.setSize(width, height, false);
    onSize(width, height);
    wake();
  }

  function loop(now: number) {
    const gap = now - last;
    last = now;
    const moving = onFrame(Math.min(0.05, gap / 1000));
    renderer.render(scene, camera);
    frame = moving ? requestAnimationFrame(loop) : 0;
    // Slow for a while: fewer pixels, rather than fewer frames.
    late = gap > 24 ? late + 1 : Math.max(0, late - 1);
    if (late > 24 && renderer.getPixelRatio() > 1) {
      late = 0;
      sharpness = Math.max(1, renderer.getPixelRatio() - 0.375);
      resize();
    }
  }

  /** Starts drawing again after the scene came to rest (its `frame` returned false). */
  function wake() {
    if (!visible || frame) return;
    last = performance.now();
    frame = requestAnimationFrame(loop);
  }

  const sizes = new ResizeObserver(resize);
  const views = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting;
    cancelAnimationFrame(frame);
    frame = 0;
    wake();
  });

  return {
    renderer,
    scene,
    camera,
    wake,
    start(handlers: { frame: typeof onFrame; size: typeof onSize }) {
      onFrame = handlers.frame;
      onSize = handlers.size;
      resize();
      // Everything is sent to the GPU now, so the first frame on screen isn't a slow one.
      renderer.render(scene, camera);
      sizes.observe(canvas);
      views.observe(canvas);
    },
    dispose() {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      views.disconnect();
      scene.traverse((object) => {
        const { geometry, material } = object as { geometry?: { dispose(): void }; material?: unknown };
        geometry?.dispose();
        for (const one of [material].flat()) {
          const m = one as { map?: { dispose(): void } | null; dispose?(): void } | undefined;
          m?.map?.dispose();
          m?.dispose?.();
        }
      });
      renderer.dispose();
    },
  };
}
