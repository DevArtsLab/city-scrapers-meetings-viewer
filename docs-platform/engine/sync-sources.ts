/**
 * Manual mirror re-sync: re-fetch sources that have a fetchable origin and
 * update sources.json. Runs only when invoked - no schedule, no CI hook.
 *
 *   node docs-platform/engine/sync-sources.ts          (pnpm run docs:sync)
 *   node docs-platform/engine/sync-sources.ts --check  (read-only: report mirrors
 *                                                     whose upstream changed,
 *                                                     for the scheduled workflow)
 *
 * Fetchable today means a github.com/.../blob/... URL, rewritten to its
 * raw.githubusercontent.com equivalent, plus the commits API for the
 * upstream revision. Everything else - Google Docs, rendered sites,
 * mirrors with no URL - prints "manual" with the origin to copy from.
 * Nothing expires: synced_at records when the snapshot was verified and
 * revision the upstream commit it was verified against, so the version a
 * mirror was taken from is always visible. Re-run `pnpm run docs:drift`
 * afterwards so findings reflect the new snapshots.
 */

import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..", "..");
const SOURCES_JSON = resolve(ROOT, "docs-platform/sources/sources.json");

interface SourceEntry {
  ref: string;
  origin: string;
  origin_path?: string;
  url?: string;
  synced_at: string;
  revision?: string;
}

interface GhRef {
  org: string;
  repo: string;
  branch: string;
  path: string;
}

/** github.com/<org>/<repo>/blob/<branch>/<path> -> repo coordinates. */
function ghRef(url: string): GhRef | null {
  const m = url.match(
    /^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/([^/]+)\/(.+)$/
  );
  if (!m) return null;
  const [, org, repo, branch, path] = m;
  return { org, repo, branch, path };
}

/** Latest commit touching the mirrored path upstream; null if undetermined. */
async function upstreamRevision(g: GhRef): Promise<string | null> {
  const api =
    `https://api.github.com/repos/${g.org}/${g.repo}/commits` +
    `?path=${encodeURIComponent(g.path)}&sha=${encodeURIComponent(g.branch)}&per_page=1`;
  try {
    const res = await fetch(api, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!res.ok) return null;
    const commits = (await res.json()) as { sha?: string }[];
    return commits[0]?.sha ?? null;
  } catch {
    return null;
  }
}

const checkOnly = process.argv.includes("--check");

/** Read-only diff: fetchable mirrors whose upstream body differs from ours. */
async function checkDrift(
  sources: SourceEntry[],
  today: string
): Promise<void> {
  let md =
    "# Upstream mirror drift\n\n" +
    "Mirrors differ from upstream. Run `pnpm docs:sync`, review the diff " +
    "under `docs-platform/sources/`, then commit.\n\n" +
    "| Mirror | recorded | upstream rev |\n|---|---|---|\n";
  let changed = 0;
  let unfetchable = 0;
  for (const src of sources) {
    const g = src.url ? ghRef(src.url) : null;
    if (!g) {
      unfetchable += 1;
      continue;
    }
    const remote = `https://raw.githubusercontent.com/${g.org}/${g.repo}/${g.branch}/${g.path}`;
    try {
      const res = await fetch(remote);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const body = await res.text();
      let current: string | null = null;
      try {
        current = readFileSync(resolve(ROOT, src.ref), "utf8");
      } catch {
        // missing local mirror counts as drift
      }
      if (current !== body) {
        changed += 1;
        const rev = (await upstreamRevision(g))?.slice(0, 7) ?? "?";
        md += `| ${src.ref} | ${src.synced_at} ${src.revision?.slice(0, 7) ?? ""} | ${rev} (as of ${today}) |\n`;
      }
    } catch {
      unfetchable += 1;
    }
  }
  const reportPath = resolve(ROOT, "docs-platform/drift/out/mirror-drift.md");
  console.log(
    `check: ${changed} changed, ${unfetchable} unfetchable, ` +
      `${sources.length - unfetchable - changed} current`
  );
  if (changed > 0) {
    console.log(md);
    mkdirSync(resolve(reportPath, ".."), { recursive: true });
    writeFileSync(reportPath, md);
    if (process.env.GITHUB_STEP_SUMMARY) {
      writeFileSync(process.env.GITHUB_STEP_SUMMARY, md, { flag: "a" });
    }
  } else {
    rmSync(reportPath, { force: true });
  }
}

async function main() {
  const doc = JSON.parse(readFileSync(SOURCES_JSON, "utf8")) as {
    $comment?: string;
    sources: SourceEntry[];
  };
  const today = new Date().toISOString().slice(0, 10);
  if (checkOnly) {
    await checkDrift(doc.sources, today);
    return;
  }
  let changed = false;

  for (const src of doc.sources) {
    const g = src.url ? ghRef(src.url) : null;
    if (!g) {
      console.log(`manual    ${src.ref}`);
      console.log(
        `          origin: ${src.origin}${src.url ? ` - ${src.url}` : ""}`
      );
      continue;
    }
    const remote = `https://raw.githubusercontent.com/${g.org}/${g.repo}/${g.branch}/${g.path}`;
    let body: string;
    try {
      const res = await fetch(remote);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      body = await res.text();
    } catch (err) {
      console.log(`failed    ${src.ref} - ${(err as Error).message}`);
      continue;
    }
    const local = resolve(ROOT, src.ref);
    const current = readFileSync(local, "utf8");
    if (current === body) {
      console.log(`current   ${src.ref} (verified ${today})`);
    } else {
      writeFileSync(local, body);
      console.log(`updated   ${src.ref} (was synced ${src.synced_at})`);
      changed = true;
    }
    src.synced_at = today;
    src.revision = (await upstreamRevision(g)) ?? src.revision;
  }

  writeFileSync(SOURCES_JSON, JSON.stringify(doc, null, 2) + "\n");
  console.log(
    changed
      ? "\nwrote updates. Run `pnpm run docs:drift` to re-evaluate findings."
      : "\nsynced_at bumped for fetched sources. `pnpm run docs:drift` if you want fresh findings."
  );
}

void main();
