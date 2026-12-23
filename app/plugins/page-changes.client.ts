type Destination = Pick<ReturnType<typeof useRoute>, "params" | "meta">;
/** The document a page shows, so it can be fetched before the page changes. */
type ContentOf = (route: Pick<Destination, "params">) => [ContentName, string];

declare module "#app" {
  interface PageMeta {
    content?: ContentOf;
  }
}
declare module "vue-router" {
  interface RouteMeta {
    content?: ContentOf;
  }
}

/**
 * The next page's content arrives first and then the page fades over. The fade holds the screen still, so nothing may be
 * waiting for the network once it has begun.
 */
export default defineNuxtPlugin((nuxtApp) => {
  const router = useRouter();
  let fade: ViewTransition | undefined;

  const load = async (route: Destination) => {
    const content = route.meta.content?.(route);
    // A failure is left for the page itself: it asks again, and shows the error page if that fails too.
    if (content) await loadContent(...content).catch(() => {});
  };

  nuxtApp.hook("page:view-transition:start", (started) => {
    fade = started;
  });
  addRouteMiddleware(
    "page-changes",
    async (to, from) => {
      if (nuxtApp.isHydrating || to.path === from.path) return;
      await load(to);
      // Leaving during a fade: end it first, or Nuxt mixes the two up and the screen stands still for four seconds.
      fade?.skipTransition();
      await fade?.finished.catch(() => {});
      fade = undefined;
    },
    { global: true },
  );

  // Pointing at a link is a good hint of where someone is going.
  document.addEventListener(
    "pointerover",
    ({ target }) => {
      const link = target instanceof Element && target.closest<HTMLAnchorElement>("a[href]");
      if (link && link.origin === location.origin && link.pathname !== location.pathname)
        load(router.resolve(link.pathname));
    },
    { passive: true },
  );
});
