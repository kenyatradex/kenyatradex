import { getReleaseCommit } from "../utils/release";

export default defineEventHandler(async (event) => {
  setHeader(event, "Cache-Control", "no-store, max-age=0");
  const commit = await getReleaseCommit();
  if (!commit) {
    throw createError({ statusCode: 503, statusMessage: "Release identity is unavailable." });
  }
  return { service: "kenya-tradex", commit };
});
