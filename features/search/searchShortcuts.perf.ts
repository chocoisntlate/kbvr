import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { DiagramSchema } from "@/features/spec/diagramSchema";
import { makeDiagramOfSize, seededRandom } from "@/test/builders";

import { searchShortcuts } from "./searchShortcuts";

/*
 * P1 benchmark: how long one search takes, i.e. the work done on every
 * keystroke in the search box. Run with `npm run bench`.
 */

const SIZES = [50, 500, 5_000];
const RUNS = 30;
const WARM_UP = 5;
const BOOTSTRAP_RESAMPLES = 10_000;
/** P1: at 500 shortcuts, p95 must fit in one 60 fps frame. */
const P1_SIZE = 500;
const P1_P95_LIMIT_MS = 16;

/** Prefixes of a typed phrase, as the query looks after each keystroke. */
const TYPED = "new tab window";
const QUERIES = Array.from({ length: TYPED.length }, (_, i) =>
  TYPED.slice(0, i + 1),
);

/** Nearest-rank percentile of an ascending-sorted array. */
function percentile(sorted: number[], p: number): number {
  const rank = Math.ceil((p / 100) * sorted.length);
  return sorted[Math.min(sorted.length, Math.max(1, rank)) - 1];
}

const ascending = (values: number[]) => [...values].sort((a, b) => a - b);

/** 95% bootstrap confidence interval for the p95 of `samples`. */
function bootstrapP95Ci(samples: number[]): [number, number] {
  const random = seededRandom(95);
  const estimates = Array.from({ length: BOOTSTRAP_RESAMPLES }, () => {
    const resample = samples.map(
      () => samples[Math.floor(random() * samples.length)],
    );
    return percentile(ascending(resample), 95);
  });
  const sorted = ascending(estimates);
  return [percentile(sorted, 2.5), percentile(sorted, 97.5)];
}

function measure(size: number) {
  const diagram = makeDiagramOfSize(size);
  let resultCount = 0;

  for (let i = 0; i < WARM_UP; i++) {
    resultCount += searchShortcuts(
      diagram,
      QUERIES[i % QUERIES.length],
      null,
    ).length;
  }

  const timings = Array.from({ length: RUNS }, (_, i) => {
    const query = QUERIES[i % QUERIES.length];
    const start = performance.now();
    // Keep the result live so the call can't be optimised away.
    resultCount += searchShortcuts(diagram, query, null).length;
    return performance.now() - start;
  });

  const sorted = ascending(timings);
  return {
    size,
    runs: RUNS,
    medianMs: percentile(sorted, 50),
    p95Ms: percentile(sorted, 95),
    p95CiMs: bootstrapP95Ci(timings),
    resultCount,
  };
}

const round = (ms: number) => Math.round(ms * 1000) / 1000;

function commitHash() {
  try {
    return execFileSync("git", ["rev-parse", "--short", "HEAD"], {
      encoding: "utf8",
    }).trim();
  } catch {
    return "unknown";
  }
}

describe("P1 search speed", () => {
  it("generated diagrams are valid and the right size", () => {
    for (const size of SIZES) {
      const diagram = makeDiagramOfSize(size);
      expect(diagram.shortcuts).toHaveLength(size);
      expect(DiagramSchema.safeParse(diagram).success).toBe(true);
    }
  });

  it(`p95 at ${P1_SIZE} shortcuts is within ${P1_P95_LIMIT_MS} ms`, () => {
    const results = SIZES.map(measure);

    const rows = results.map((r) => ({
      "Diagram size": `${r.size.toLocaleString("en")} shortcuts`,
      Runs: r.runs,
      "Median (ms)": round(r.medianMs),
      "p95 (ms)": round(r.p95Ms),
      "95% CI of p95 (ms)": `${round(r.p95CiMs[0])} – ${round(r.p95CiMs[1])}`,
      "Meets P1":
        r.size === P1_SIZE
          ? r.p95Ms <= P1_P95_LIMIT_MS
            ? "Yes"
            : "No"
          : "n/a",
    }));
    console.table(rows);

    const outDir = path.join(process.cwd(), "bench-results");
    mkdirSync(outDir, { recursive: true });
    writeFileSync(
      path.join(outDir, "p1.json"),
      JSON.stringify(
        {
          date: new Date().toISOString(),
          commit: commitHash(),
          node: process.version,
          queries: QUERIES,
          p1: { size: P1_SIZE, p95LimitMs: P1_P95_LIMIT_MS },
          results,
        },
        null,
        2,
      ),
    );

    const p1 = results.find((r) => r.size === P1_SIZE)!;
    expect(p1.p95Ms).toBeLessThanOrEqual(P1_P95_LIMIT_MS);
  });
});
