import { writeFileSync } from "node:fs";
import { verifyRelease } from "./lib/release-pipeline.mjs";

try {
  const release = await verifyRelease({ site: process.env.SITE_URL, commit: process.env.DEPLOY_SHA });
  if (process.env.RELEASE_MANIFEST) writeFileSync(process.env.RELEASE_MANIFEST, JSON.stringify(release) + "\n");
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
