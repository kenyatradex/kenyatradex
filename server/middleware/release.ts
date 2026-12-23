import { getReleaseCommit } from "../utils/release";

export default defineEventHandler(async (event) => {
  const commit = await getReleaseCommit();
  if (commit) setHeader(event, "X-Release-Commit", commit);
});
