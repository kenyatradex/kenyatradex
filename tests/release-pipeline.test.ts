import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHmac } from "node:crypto";
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, it } from "node:test";
import { parse } from "yaml";
import { queuePublications, requireCommit, requireSite, signedHeaders, verifyRelease } from "../scripts/lib/release-pipeline.mjs";

const commit = "a".repeat(40);
const site = "https://kenyatradex.africa";
const body = JSON.stringify({ deploySha: commit, publications: [] });
const secret = "focused-test-secret";
const noWait = async () => {};
const quiet = () => {};
const accepted = () => Response.json({ success: true, accepted: 0 });
const page = (sha = commit) => new Response("<!doctype html><title>Kenya Tradex</title>", {
  headers: { "content-type": "text/html", "x-release-commit": sha },
});

describe("newsletter release request", () => {
  it("preserves timestamped HMAC and exact UTF-8 body bytes", () => {
    const raw = '{"title":"Mombasa → Nairobi", "version":2}\n';
    const headers = signedHeaders(raw, secret, "1798000000");
    assert.equal(headers["x-newsletter-signature"], createHmac("sha256", secret).update(`1798000000.${raw}`).digest("base64url"));
    assert.equal(headers["x-newsletter-timestamp"], "1798000000");
  });

  it("accepts zero newly inserted publications on an idempotent retry", async () => {
    const result = await queuePublications({ site, commit, body, secret, fetchImpl: async () => accepted(), log: quiet });
    assert.equal(result.accepted, 0);
  });

  it("retries only transient responses, refreshing the signature but retaining the snapshot", async () => {
    let calls = 0;
    const timestamps: string[] = [];
    await queuePublications({ site, commit, body, secret, wait: noWait, now: () => 1798000000000 + calls * 10000,
      fetchImpl: async (url: string, options: RequestInit) => {
        assert.equal(url, `${site}/api/newsletter/publications`);
        assert.equal(options.body, body);
        assert.equal(options.redirect, "error");
        const headers = options.headers as Record<string, string>;
        timestamps.push(headers["x-newsletter-timestamp"]!);
        assert.equal(headers["x-newsletter-signature"], signedHeaders(body, secret, timestamps.at(-1))["x-newsletter-signature"]);
        calls++;
        return calls === 3 ? accepted() : new Response("temporarily unavailable", { status: calls === 1 ? 409 : 503 });
      }, log: quiet });
    assert.equal(calls, 3);
    assert.equal(new Set(timestamps).size, 3);
  });

  for (const status of [400, 401, 403, 404, 302]) {
    it(`stops immediately on HTTP ${status} without leaking response content`, async () => {
      let calls = 0;
      await assert.rejects(queuePublications({ site, commit, body, secret, wait: noWait, log: quiet,
        fetchImpl: async () => { calls++; return new Response(secret, { status }); } }), (error: Error) => {
        assert.match(error.message, new RegExp(`HTTP ${status}`));
        assert.ok(!error.message.includes(secret));
        return true;
      });
      assert.equal(calls, 1);
    });
  }

  it("bounds network retries and does not print secret-bearing exceptions", async () => {
    let calls = 0;
    const logs: string[] = [];
    await assert.rejects(queuePublications({ site, commit, body, secret, attempts: 3, wait: noWait,
      fetchImpl: async () => { calls++; throw new Error(secret); }, log: (line: string) => logs.push(line) }), /retries exhausted/);
    assert.equal(calls, 3);
    assert.ok(!logs.join(" ").includes(secret));
  });

  it("retries HTTP 429 safely", async () => {
    let calls = 0;
    await queuePublications({ site, commit, body, secret, wait: noWait, log: quiet,
      fetchImpl: async () => ++calls === 1 ? new Response("busy", { status: 429 }) : accepted() });
    assert.equal(calls, 2);
  });

  it("rejects an invalid success acknowledgement", async () => {
    await assert.rejects(queuePublications({ site, commit, body, secret, log: quiet,
      fetchImpl: async () => Response.json({ success: false }) }), /invalid acknowledgement/);
  });

  it("does not contact the server with a different publication commit or missing secret", async () => {
    const fetchImpl = async () => { assert.fail("No network request is permitted"); };
    await assert.rejects(queuePublications({ site, commit, body: body.replace(commit, "b".repeat(40)), secret, fetchImpl }), /does not match/);
    await assert.rejects(queuePublications({ site, commit, body, secret: "", fetchImpl }), /SECRET is required/);
  });
});

describe("public release verification", () => {
  it("requires the exact release API and page commit on three consecutive checks", async () => {
    let calls = 0;
    const result = await verifyRelease({ site, commit, wait: noWait, log: quiet,
      fetchImpl: async (url: string, options: RequestInit) => {
        calls++;
        assert.equal(options.redirect, "error");
        assert.equal(options.cache, "no-store");
        assert.ok(url.includes("release-check="));
        return url.includes("/api/release") ? Response.json({ service: "kenya-tradex", commit }) : page();
      } });
    assert.equal(result.commit, commit);
    assert.equal(calls, 6);
  });

  it("does not mistake an old/static HTTP 200 home page for the deployed release", async () => {
    await assert.rejects(verifyRelease({ site, commit, wait: noWait, attempts: 3, log: quiet,
      fetchImpl: async (url: string) => url.includes("/api/release") ? Response.json({ service: "kenya-tradex", commit }) : page("old") }), /did not serve the expected commit/);
  });

  it("does not mistake a stale release endpoint for a current release", async () => {
    let calls = 0;
    await assert.rejects(verifyRelease({ site, commit, wait: noWait, attempts: 3, log: quiet,
      fetchImpl: async () => { calls++; return Response.json({ service: "kenya-tradex", commit: "b".repeat(40) }); } }), /did not serve/);
    assert.equal(calls, 3);
  });

  it("resets consecutive confirmation after a mixed rollout", async () => {
    let checks = 0;
    await verifyRelease({ site, commit, wait: noWait, attempts: 5, log: quiet,
      fetchImpl: async (url: string) => {
        if (url.includes("/api/release")) {
          checks++;
          return Response.json({ service: "kenya-tradex", commit });
        }
        return page(checks === 2 ? "stale" : commit);
      } });
    assert.equal(checks, 5);
  });

  it("rejects unsafe origins and incomplete identities before network activity", () => {
    for (const value of ["http://example.com", "https://user:password@example.com", "https://example.com/other", "https://example.com/?token=x"]) {
      assert.throws(() => requireSite(value));
    }
    for (const value of ["", "main", "abcd123", "a".repeat(40) + "\n"]) assert.throws(() => requireCommit(value));
  });
});

describe("build identity and workflow regressions", () => {
  it("writes only the build SHA to an isolated asset and rejects invalid SHAs", () => {
    const directory = mkdtempSync(join(tmpdir(), "release-test-"));
    try {
      const script = resolve("scripts/write-release.mjs");
      let result = spawnSync(process.execPath, [script], { cwd: directory, env: { ...process.env, RELEASE_SHA: commit }, encoding: "utf8" });
      assert.equal(result.status, 0, result.stderr);
      assert.deepEqual(JSON.parse(readFileSync(join(directory, ".release/metadata.json"), "utf8")), { commit });
      result = spawnSync(process.execPath, [script], { cwd: directory, env: { ...process.env, RELEASE_SHA: "bad" } });
      assert.notEqual(result.status, 0);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it("parses every workflow shell script with bash -n, including heredocs", () => {
    for (const file of readdirSync(".github/workflows").filter((file) => file.endsWith(".yml"))) {
      const workflow = parse(readFileSync(join(".github/workflows", file), "utf8"));
      for (const job of Object.values(workflow.jobs) as Array<{ steps: Array<{ name?: string; run?: string }> }>) {
        for (const step of job.steps) {
          if (!step.run) continue;
          const result = spawnSync("bash", ["-n"], { input: step.run.replace(/\$\{\{[\s\S]*?\}\}/g, "test-value"), encoding: "utf8" });
          assert.equal(result.status, 0, `${file}: ${step.name}: ${result.stderr}`);
        }
      }
    }
  });

  it("keeps newsletter failures in a separate workflow after verified deployment", () => {
    const deploy = parse(readFileSync(".github/workflows/deploy.yml", "utf8"));
    const steps = deploy.jobs.deploy.steps;
    assert.ok(!JSON.stringify(deploy).includes("NEWSLETTER_PIPELINE_SECRET"));
    const verify = steps.findIndex((step: { run?: string }) => step.run?.includes("scripts/verify-release.mjs"));
    const artifact = steps.findIndex((step: { uses?: string }) => step.uses?.startsWith("actions/upload-artifact"));
    assert.ok(verify > 0 && artifact > verify);
    assert.equal(deploy.jobs.image.steps.find((step: { uses?: string }) => step.uses?.startsWith("docker/build-push-action")).with["build-args"].includes("RELEASE_SHA="), true);
    const newsletter = parse(readFileSync(".github/workflows/newsletter-publications.yml", "utf8"));
    assert.deepEqual(newsletter.on.workflow_run.workflows, ["Deploy"]);
    assert.equal(newsletter.jobs.publications.if, "github.event.workflow_run.conclusion == 'success'");
    assert.ok(newsletter.jobs.publications.steps.some((step: { name?: string; if?: string }) => step.name === "Email newsletter result separately" && step.if === "always()"));
    const queue = newsletter.jobs.publications.steps.find((step: { run?: string }) => step.run?.includes("scripts/queue-newsletter.mjs"));
    assert.ok(queue.run.indexOf("scripts/verify-release.mjs") < queue.run.indexOf("scripts/queue-newsletter.mjs"));
  });
});
