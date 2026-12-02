import { expect, test } from "@playwright/test";
import lighthouse from "lighthouse";

import { LIGHTHOUSE_PORT } from "./support/constants";

const PAGES = ["/", "/browse", "/editor"];
const MIN_SCORE = 90;

test.describe("accessibility (Q1)", () => {
  for (const pagePath of PAGES) {
    test(`accessibility score ${pagePath}`, async ({
      page,
      baseURL,
    }, testInfo) => {
      // Opening a page makes sure Playwright's Chromium is running, with the
      // remote-debugging port Lighthouse attaches to.
      await page.goto(pagePath);

      const result = await lighthouse(`${baseURL}${pagePath}`, {
        port: LIGHTHOUSE_PORT,
        output: "json",
        logLevel: "error",
        onlyCategories: ["accessibility"],
        formFactor: "desktop",
        screenEmulation: { disabled: true },
      });
      const score = Math.round(
        (result?.lhr.categories.accessibility.score ?? 0) * 100,
      );

      // Recorded for the LO3 results table.
      testInfo.annotations.push({
        type: "lighthouse accessibility",
        description: `${pagePath}: ${score}`,
      });
      const failedAudits = Object.values(result?.lhr.audits ?? {})
        .filter((audit) => audit.score === 0)
        .map((audit) => audit.id);

      expect(
        score,
        `score ${score} on ${pagePath}; failing audits: ${failedAudits.join(", ") || "none"}`,
      ).toBeGreaterThanOrEqual(MIN_SCORE);
    });
  }
});
