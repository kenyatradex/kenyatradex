type Captcha = {
  ready: (done: () => void) => void;
  render: (element: HTMLElement, options: Record<string, unknown>) => number;
  getResponse: (widget?: number) => string;
  reset: (widget?: number) => void;
};
declare global {
  interface Window {
    grecaptcha?: Captcha;
  }
}

/** Google's script, asked for once however many forms need it. */
let script: Promise<Captcha> | undefined;
const load = () =>
  (script ??= new Promise<Captcha>((resolve, reject) => {
    const tag = document.createElement("script");
    tag.src = "https://www.google.com/recaptcha/api.js?render=explicit";
    tag.async = true;
    tag.onload = () => window.grecaptcha!.ready(() => resolve(window.grecaptcha!));
    tag.onerror = () => {
      script = undefined;
      reject(new Error("Failed to load reCAPTCHA"));
    };
    document.head.appendChild(tag);
  }));

/** The "I'm not a robot" box in a form. It's fetched when the form is near, or as soon as someone starts on it. */
export function useRecaptcha(box: Readonly<Ref<HTMLElement | null>>) {
  const sitekey = useRuntimeConfig().public.recaptchaSiteKey;
  /** The box still has to be ticked. */
  const missing = ref(false);
  let captcha: Captcha | undefined;
  let widget: number | undefined;

  async function show() {
    captcha = await load();
    if (!box.value || widget !== undefined) return;
    widget = captcha.render(box.value, {
      sitekey,
      callback: () => (missing.value = false),
      "expired-callback": () => (missing.value = true),
    });
  }
  /** What Google gave for the ticked box, or nothing. */
  async function answer() {
    await show().catch(() => {});
    const given = widget === undefined ? "" : captcha!.getResponse(widget);
    missing.value = !given;
    return given;
  }
  const reset = () => widget !== undefined && captcha!.reset(widget);

  onMounted(() => {
    const el = box.value;
    if (!el) return;
    const start = () => void show().catch(() => {});
    el.closest("form")?.addEventListener("focusin", start, { once: true });
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        near.disconnect();
        start();
      },
      { rootMargin: "500px 0px" },
    );
    near.observe(el);
    onBeforeUnmount(() => near.disconnect());
  });

  return { missing, answer, reset };
}
