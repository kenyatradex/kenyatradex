import { queryCollection } from "@nuxt/content/server";
import { CONTENT_KEYS } from "#shared/content-keys";

/** One document, for moving between pages (app/composables/useContent.ts). */
export default defineEventHandler(async (event) => {
  const collection = getRouterParam(event, "collection") as keyof typeof CONTENT_KEYS;
  const value = getQuery(event).value;
  if (!Object.hasOwn(CONTENT_KEYS, collection) || typeof value !== "string")
    throw createError({ statusCode: 404, statusMessage: "Not Found" });

  const found = await queryCollection(event, collection)
    .where(CONTENT_KEYS[collection] as never, "=", value)
    .first();
  if (!found) throw createError({ statusCode: 404, statusMessage: "Not Found" });
  return found;
});
