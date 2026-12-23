import { createHmac } from "node:crypto";

export function requireCommit(commit) {
  if (typeof commit !== "string" || commit.length !== 40 || !/^[a-f0-9]{40}$/.test(commit)) throw new Error("A full deployment commit SHA is required.");
  return commit;
}

export function requireSite(site) {
  const url = new URL(site);
  if (url.protocol !== "https:" || url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
    throw new Error("SITE_URL must be an HTTPS origin without credentials.");
  }
  return url.origin;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function verifyRelease({ site, commit, fetchImpl = fetch, wait = sleep, attempts = 30, log = console.log }) {
  const origin = requireSite(site);
  requireCommit(commit);
  let consecutive = 0;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const options = { redirect: "error", cache: "no-store", signal: AbortSignal.timeout(10_000) };
      const query = `?release-check=${commit}-${Date.now()}-${attempt}`;
      const release = await fetchImpl(`${origin}/api/release${query}`, options);
      const value = release.ok ? await release.json() : null;
      if (value?.service !== "kenya-tradex" || value.commit !== commit) throw new Error("Release does not match.");
      const page = await fetchImpl(`${origin}/${query}`, { ...options, signal: AbortSignal.timeout(10_000) });
      const matches = page.ok && page.headers.get("x-release-commit") === commit &&
        (page.headers.get("content-type") || "").includes("text/html");
      await page.body?.cancel();
      if (!matches) throw new Error("Public page does not match.");
      consecutive++;
      if (consecutive >= 3) {
        log(`Verified public website commit ${commit} in three consecutive checks.`);
        return { service: "kenya-tradex", commit };
      }
    } catch {
      consecutive = 0;
    }
    log(`Waiting for public website commit ${commit} (${attempt}/${attempts}).`);
    if (attempt < attempts) await wait(10_000);
  }
  throw new Error("The public website did not serve the expected commit. Check Dokploy and domain routing; newsletter publication was not started.");
}

export function signedHeaders(body, secret, timestamp) {
  if (!secret) throw new Error("NEWSLETTER_PIPELINE_SECRET is required.");
  return {
    "Content-Type": "application/json",
    "x-newsletter-timestamp": timestamp,
    "x-newsletter-signature": createHmac("sha256", secret).update(`${timestamp}.${body}`).digest("base64url"),
  };
}

export async function queuePublications({ site, commit, body, secret, fetchImpl = fetch, wait = sleep,
  now = Date.now, attempts = 6, log = console.log }) {
  const origin = requireSite(site);
  requireCommit(commit);
  const payload = JSON.parse(body);
  if (payload.deploySha !== commit || !Array.isArray(payload.publications)) throw new Error("Publication commit does not match the verified deployment.");
  if (!secret) throw new Error("NEWSLETTER_PIPELINE_SECRET is required.");
  for (let attempt = 1; attempt <= attempts; attempt++) {
    let response;
    try {
      response = await fetchImpl(`${origin}/api/newsletter/publications`, {
        method: "POST", redirect: "error", signal: AbortSignal.timeout(30_000), body,
        headers: signedHeaders(body, secret, String(Math.floor(now() / 1000))),
      });
    } catch {
      // A lost response can be retried: the server uniquely keys article/version.
    }
    if (response?.ok) {
      const result = await response.json();
      if (result?.success !== true || !Number.isInteger(result.accepted) || result.accepted < 0) {
        throw new Error("Newsletter endpoint returned an invalid acknowledgement.");
      }
      log(`Newsletter publication queue acknowledged; ${result.accepted} new publication(s).`);
      return result;
    }
    const status = response?.status;
    await response?.body?.cancel();
    if (status && status !== 409 && status !== 429 && status < 500) {
      throw new Error(`Newsletter publication request rejected (HTTP ${status}); check newsletter configuration. Website deployment is unchanged.`);
    }
    if (attempt < attempts) {
      log(`Newsletter queue temporarily unavailable (${attempt}/${attempts}); retrying safely.`);
      await wait(10_000);
    }
  }
  throw new Error("Newsletter publication retries exhausted. Website deployment is unchanged; rerun Newsletter Publications after recovery.");
}
