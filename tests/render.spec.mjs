// Every component renders, without an error, in light and dark, and fits a
// phone. This is the test that catches "it throws on render".
import { test, expect } from "@playwright/test";
import { PAGE } from "./build.mjs";

// Collect what the page complains about while it renders.
async function open(page, { theme } = {}) {
  const problems = [];
  page.on("pageerror", (e) => problems.push(`error: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning") problems.push(`${m.type()}: ${m.text()}`);
  });
  await page.goto(PAGE);
  if (theme) await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
  // The last fixture, and the fonts: by then every effect has run, so a late
  // warning is collected too.
  await expect(page.locator("[data-fixture]").last()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  return problems;
}

test("no component throws when it renders", async ({ page }) => {
  await open(page);
  const threw = await page.locator("[data-fixture-error]").allTextContents();
  expect(threw).toEqual([]);
});

test("the page renders with no errors or React warnings", async ({ page }) => {
  expect(await open(page)).toEqual([]);
});

test("every exported component has a fixture", async ({ page }) => {
  await open(page);
  const exported = await page.evaluate(() => window.__components);
  const fixtures = await page.locator("[data-fixture]").evaluateAll((els) => els.map((e) => e.dataset.fixture));
  expect(exported.length).toBeGreaterThan(20);
  expect(exported.filter((name) => !fixtures.includes(name)), "exports with no <Fixture> in tests/fixtures/app.jsx").toEqual([]);
});

for (const theme of ["light", "dark"]) {
  test(`every fixture draws something, ${theme}`, async ({ page }) => {
    const problems = await open(page, { theme });
    const empty = await page.locator("[data-fixture]").evaluateAll((els) =>
      els
        .filter((e) => {
          // The heading is the fixture's own; the component is what follows it.
          const body = [...e.children].slice(1);
          return !body.some((c) => c.getBoundingClientRect().width > 0 && c.getBoundingClientRect().height > 0);
        })
        .map((e) => e.dataset.fixture),
    );
    // Sheet and Toast are closed until opened; their triggers are what draws.
    expect(empty).toEqual([]);
    expect(problems).toEqual([]);
  });
}

test("the page colours follow the theme", async ({ page }) => {
  await open(page);
  const light = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  const dark = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(dark).not.toBe(light);
});

test("nothing scrolls sideways at 390px", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await open(page);
  const wide = await page.evaluate(() => {
    const limit = document.documentElement.clientWidth;
    if (document.documentElement.scrollWidth <= limit) return [];
    // Name the fixtures that stick out, so the failure says where to look.
    const names = [...document.querySelectorAll("[data-fixture]")].filter((e) => e.getBoundingClientRect().right > limit + 1 || e.scrollWidth > e.clientWidth + 1).map((e) => e.dataset.fixture);
    return names.length ? names : [`the page is ${document.documentElement.scrollWidth}px wide, and no fixture is the cause`];
  });
  expect(wide).toEqual([]);
});

test("an icon with a label is an image with that name; one without is hidden", async ({ page }) => {
  await open(page);
  const icons = page.locator('[data-fixture="Icon"] svg');
  await expect(page.getByRole("img", { name: "Sync failed" })).toBeVisible();
  expect(await icons.first().getAttribute("aria-hidden")).toBe("true");
});
