import { readFileSync } from "node:fs";
import { queuePublications } from "./lib/release-pipeline.mjs";

try {
  await queuePublications({
    site: process.env.SITE_URL,
    commit: process.env.DEPLOY_SHA,
    body: readFileSync(process.env.PUBLICATIONS_FILE, "utf8"),
    secret: process.env.NEWSLETTER_PIPELINE_SECRET,
  });
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
