import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
const base = process.env.PREVIEW_URL || "http://127.0.0.1:18746";
const screenshots = process.env.SCREENSHOT_DIR;
if (screenshots) await mkdir(screenshots, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
});
try {
  for (const [width, height, colorScheme, prefix] of [
    [1440, 1000, "light", ""],
    [768, 1000, "light", "/de"],
    [390, 844, "dark", "/de"],
    [320, 800, "dark", ""],
  ]) {
    const context = await browser.newContext({
      viewport: { width, height },
      colorScheme,
      reducedMotion: width <= 390 ? "reduce" : "no-preference",
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    for (const route of [
      "/",
      "/vision/",
      "/architecture/",
      "/contribute/",
      "/community/",
      "/development/",
      "/roadmap/",
      "/devlog/",
    ]) {
      const response = await page.goto(`${base}${prefix}${route}`);
      assert.equal(response.status(), 200);
      assert.equal(
        await page.locator("html").getAttribute("lang"),
        prefix ? "de" : "en",
      );
      assert.equal(await page.locator("main h1").count(), 1);
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `Overflow at ${prefix}${route}, ${width}px`,
      );
      assert.equal(await page.locator("iframe").count(), 0);
      const transfers = await page.evaluate(() =>
        performance
          .getEntriesByType("resource")
          .reduce((sum, entry) => sum + entry.encodedBodySize, 0),
      );
      assert.ok(
        transfers < 200_000,
        `Asset transfer budget exceeded at ${prefix}${route}: ${transfers}`,
      );
      if (process.env.AXE_PATH) {
        await page.addScriptTag({ path: process.env.AXE_PATH });
        const results = await page.evaluate(() =>
          window.axe.run({
            runOnly: {
              type: "tag",
              values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
            },
          }),
        );
        assert.deepEqual(
          results.violations.map(({ id, nodes }) => ({
            id,
            targets: nodes.map(({ target }) => target),
          })),
          [],
          `${prefix}${route}, ${width}px`,
        );
      }
      if (
        screenshots &&
        ((width === 1440 &&
          ["/", "/contribute/", "/development/"].includes(route)) ||
          (width === 390 && ["/", "/community/"].includes(route)))
      ) {
        await page.screenshot({
          path: join(
            screenshots,
            `erp4us-${route.replaceAll("/", "") || "home"}-${width}.png`,
          ),
          fullPage: true,
        });
      }
      if (route === "/") {
        assert.equal(
          await page
            .locator(`main a[href="${prefix}/vision/#answer-first"]`)
            .count(),
          1,
        );
        await page.keyboard.press("Tab");
        assert.equal(
          await page.evaluate(() =>
            document.activeElement.getAttribute("href"),
          ),
          "#content",
        );
        const nav = page.locator(".nav-group").first().locator("summary");
        await nav.focus();
        await page.keyboard.press("Enter");
        assert.ok(await nav.locator("..").evaluate((el) => el.open));
        await page.keyboard.press("Escape");
        assert.equal(await nav.locator("..").evaluate((el) => el.open), false);
        const opposite = colorScheme === "dark" ? "light" : "dark";
        await page.locator("#site-theme").selectOption(opposite);
        assert.equal(
          await page.locator("html").getAttribute("data-theme"),
          opposite,
        );
        await page.reload();
        assert.equal(
          await page.locator("html").getAttribute("data-theme"),
          opposite,
        );
        await page.locator("#site-theme").selectOption("system");
        assert.equal(
          await page.evaluate(() => {
            const flow = [...document.querySelectorAll(".product-flow")].filter(
              (element) => element.checkVisibility(),
            );
            const search = document.querySelector("#central-search");
            return flow.length === 1 &&
              search.compareDocumentPosition(flow[0]) &
                Node.DOCUMENT_POSITION_FOLLOWING
              ? "search-first"
              : "flow-first";
          }),
          width <= 760 ? "search-first" : "flow-first",
        );
        const search = page.locator("#central-search");
        const stage = search.locator(".cs-stage");
        assert.equal(await stage.getAttribute("aria-hidden"), "true");
        assert.equal(
          await stage.locator("a, button, input, [tabindex]").count(),
          0,
        );
        assert.equal(await search.locator(".cs-steps ol button").count(), 5);
        const toggle = search.locator(".cs-toggle");
        if (width <= 390) {
          assert.match(await toggle.innerText(), /Play|abspielen/);
          assert.equal(await stage.getAttribute("data-scene"), "find");
        } else {
          await stage.scrollIntoViewIfNeeded();
          await page.waitForFunction(
            () => document.querySelector(".cs-stage").dataset.scene !== "home",
            undefined,
            { timeout: 10000 },
          );
          await toggle.click();
          assert.match(await toggle.innerText(), /Play|abspielen/);
          const scene = await stage.getAttribute("data-scene");
          await page.waitForTimeout(3000);
          assert.equal(await stage.getAttribute("data-scene"), scene);
        }
        await search.locator(".cs-steps ol button").nth(4).click();
        assert.equal(await stage.getAttribute("data-scene"), "talk");
        assert.equal(
          await search
            .locator('.cs-steps ol button[aria-current="step"]')
            .getAttribute("data-step"),
          "4",
        );
      }
      if (route === "/vision/") {
        const mockup = page.locator("#answer-first figure");
        assert.equal(await mockup.locator("figcaption").count(), 1);
        assert.equal(
          await mockup.locator("a, button, input, [tabindex]").count(),
          0,
        );
        assert.equal(
          await mockup.locator('svg:not([aria-hidden="true"])').count(),
          0,
        );
        const text = await mockup.innerText();
        assert.match(text, /10 × NM-1000\/A/);
        assert.match(text, /NM-1100\/A/);
        assert.match(text, /20 (needed|benötigt)/);
        assert.match(text, /8 (reserved|reserviert)/);
        assert.match(text, /12 (missing|fehlen)/);
        assert.match(text, /120 (of|von) 160/);
      }
      if (route === "/roadmap/") {
        const stages = page.locator(".stage-grid > li");
        assert.equal(await stages.count(), 16);
        assert.equal(
          await stages.locator('a[href*="/erp4us/milestone/"]').count(),
          16,
        );
      }
      const demos = page.locator("#proof-of-concept");
      assert.equal(await demos.count(), route === "/development/" ? 1 : 0);
      if (route === "/development/") {
        const players = demos.locator("video");
        assert.equal(await players.count(), 5);
        assert.ok(
          await players.evaluateAll((elements) =>
            elements.every(
              (player) =>
                player.paused &&
                !player.autoplay &&
                player.controls &&
                player.loop &&
                player.preload === "none" &&
                player.hasAttribute("aria-label"),
            ),
          ),
        );
        assert.ok(
          await page.evaluate(
            () =>
              !performance
                .getEntriesByType("resource")
                .some((entry) => /\.(webm|gif)$/.test(entry.name)),
          ),
          "Animated media fetched before playback",
        );
        const transcript = demos.locator("summary").first();
        await transcript.focus();
        await page.keyboard.press("Enter");
        assert.ok(
          await transcript.locator("..").evaluate((detail) => detail.open),
        );
        assert.match(
          await transcript.locator("..").locator("code").innerText(),
          /erpctl --root \.\/config doctor/,
        );
        await page.keyboard.press("Enter");
        if (width === 1440 || width === 390) {
          await players.first().evaluate(async (player) => {
            await player.play();
            if (player.videoWidth !== 1200 || player.videoHeight !== 650)
              throw Error("Unexpected terminal recording dimensions");
            player.pause();
          });
        }
      }
      if (
        route === "/contribute/" &&
        (await page.locator("#area-filter").count())
      ) {
        const items = page.locator("#opportunity-list > li");
        assert.ok(await items.count());
        await page.locator("#area-filter").selectOption("docs");
        assert.ok(await items.filter({ visible: true }).count());
        assert.equal(
          await page
            .locator('#opportunity-list > li:not([data-areas~="docs"]):visible')
            .count(),
          0,
        );
        await page.locator("#area-filter").selectOption("");
        assert.equal(
          await items.filter({ visible: true }).count(),
          await items.count(),
        );
        assert.equal(
          await page.locator("body").getAttribute("data-compromised"),
          null,
        );
      }
    }
    const demoResponse = await page.goto(`${base}${prefix}/demos/`);
    assert.equal(demoResponse.status(), 200);
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `Demo layout overflows at ${width}px`,
    );
    const walkthroughs = page.locator(".walkthrough");
    assert.equal(await walkthroughs.count(), 3);
    for (const walkthrough of await walkthroughs.all()) {
      const progress = walkthrough.locator("progress");
      const summary = walkthrough.locator("summary").first();
      await summary.focus();
      await page.keyboard.press("Enter");
      await walkthrough.locator('progress[value="1"]').waitFor();
      await walkthrough.locator(".reset").click();
      assert.equal(await progress.evaluate((element) => element.value), 0);
      await walkthrough.locator(".walkthrough-play").click();
      assert.equal(await progress.evaluate((element) => element.value), 1);
      const pause = walkthrough.locator(".walkthrough-pause");
      await pause.click();
      assert.match(await pause.innerText(), /Resume|Fortsetzen/);
      await pause.click();
      assert.match(await pause.innerText(), /Pause/);
      await walkthrough.locator(".reset").click();
      assert.equal(await progress.evaluate((element) => element.value), 0);
      assert.ok(await pause.isDisabled());
    }
    if (width === 1440 || width === 390) {
      const search = page.locator("#search");
      await search.locator(".walkthrough-play").click();
      await page.waitForFunction(
        () => document.querySelector("#search progress").value === 3,
        undefined,
        { timeout: 15000 },
      );
      assert.ok(await search.locator(".walkthrough-pause").isDisabled());
      const recordings = page.locator("#recordings video");
      assert.equal(await recordings.count(), 4);
      for (const recording of await recordings.all()) {
        await recording.evaluate(async (player) => {
          await player.play();
          if (player.videoWidth !== 1280 || player.videoHeight !== 800)
            throw Error("Unexpected UI recording dimensions");
          player.pause();
        });
      }
    }
    assert.deepEqual(errors, []);
    await context.close();
  }
  console.log(
    "Passed Chromium navigation, locale, theme, filtering, layout and asset-budget checks at 320/390/768/1440 px",
  );
} finally {
  await browser.close();
}
