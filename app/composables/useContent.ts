import type { Collections } from "@nuxt/content";
import { CONTENT_KEYS } from "#shared/content-keys";

export type ContentName = keyof typeof CONTENT_KEYS;

const keyOf = (collection: ContentName, value: string) => `content:${collection}:${value}`;

/** What this visit has already loaded, so going back is immediate. */
const seen = new Map<string, unknown>();

/** Someone editing in Studio needs the browser's own copy of the content: that's where their drafts are. */
const editing = () => import.meta.client && document.cookie.includes("studio-session-check=true");

const asked = new Map<string, Promise<unknown>>();

/**
 * Asks the server for one document, once per visit. Left to itself, Nuxt Content downloads a whole database (about 1 MB)
 * before it can show the second page.
 */
export function loadContent(collection: ContentName, value: string) {
  const key = keyOf(collection, value);
  if (seen.has(key) || editing()) return Promise.resolve(seen.get(key));
  if (!asked.has(key)) {
    const request = $fetch<unknown>(`/api/content/${collection}`, { query: { value } })
      .then((found) => {
        seen.set(key, found);
        return found;
      })
      .finally(() => asked.delete(key));
    asked.set(key, request);
  }
  return asked.get(key)!;
}

/** One document. */
export async function useContentItem<T extends ContentName>(collection: T, value: string) {
  const key = keyOf(collection, value);
  const result = await useAsyncData<Collections[T] | null>(
    key,
    async () => {
      if (import.meta.server || editing()) {
        return await queryCollection(collection)
          .where(CONTENT_KEYS[collection] as never, "=", value)
          .first();
      }
      return (await loadContent(collection, value)) as Collections[T];
    },
    {
      getCachedData(key, nuxtApp, { cause }) {
        if (nuxtApp.isHydrating) return nuxtApp.payload.data[key];
        if (import.meta.client && cause === "initial" && !editing()) return seen.get(key) as Collections[T] | undefined;
      },
    },
  );
  if (import.meta.client && result.data.value) seen.set(key, result.data.value);
  return result;
}

/** The document a page is made of. Shows the error page when there isn't one. */
export async function usePageContent<T extends ContentName>(collection: T, value: string) {
  const { data, error, status } = await useContentItem(collection, value);
  if (!data.value) {
    // Left before it arrived: this page is gone, so there's nothing to report and nothing more to set up.
    if (import.meta.client && status.value !== "success" && !error.value) await new Promise(() => {});
    const missing = !error.value || error.value.statusCode === 404;
    throw createError({
      statusCode: missing ? 404 : 500,
      statusMessage: missing ? "Page Not Found" : "Page Not Loaded",
      fatal: true,
    });
  }
  return data as Ref<Collections[T]>;
}
