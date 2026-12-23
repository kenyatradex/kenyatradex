import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const commit = process.env.RELEASE_SHA || "development";
if (commit !== "development" && (commit.length !== 40 || !/^[a-f0-9]{40}$/.test(commit))) {
  throw new Error("RELEASE_SHA must be a full Git commit SHA.");
}
const directory = resolve(".release");
mkdirSync(directory, { recursive: true });
writeFileSync(resolve(directory, "metadata.json"), JSON.stringify({ commit }) + "\n");
