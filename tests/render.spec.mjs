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

test("an icon and its label share one line in a Button and a Chip, at the height of one without an icon", async ({ page }) => {
  await open(page);
  const box = (sel) => page.locator(sel).evaluate((e) => {
    const r = e.getBoundingClientRect();
    return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, height: r.height };
  });
  // The label's own box: the text node, not the control around it.
  const label = (sel) => page.locator(sel).evaluate((e) => {
    const range = document.createRange();
    const node = [...e.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim());
    // From the first letter to the last, leaving out the space typed
    // between the label and the icon.
    const start = node.textContent.search(/\S/);
    range.setStart(node, start);
    range.setEnd(node, start + node.textContent.trim().length);
    const r = range.getBoundingClientRect();
    return { top: r.top, bottom: r.bottom, left: r.left, right: r.right };
  });
  for (const [withIcon, without, iconFirst] of [
    ["#btn-icon", "#btn-plain", true],
    ["#btn-icon-sm", "#btn-plain-sm", false],
    ["#chip-icon", "#chip-plain", true],
  ]) {
    const control = await box(withIcon);
    const plain = await box(without);
    const icon = await box(`${withIcon} svg`);
    const text = await label(withIcon);
    // Side by side with the typed space between them, not stacked.
    const gap = iconFirst ? text.left - icon.right : icon.left - text.right;
    expect(gap, `${withIcon} gap`).toBeGreaterThan(1);
    expect(gap, `${withIcon} gap`).toBeLessThan(8);
    // The glyph is centred on the label, give or take the optical lift.
    const mid = (r) => (r.top + r.bottom) / 2;
    expect(Math.abs(mid(icon) - mid(text)), `${withIcon} centre`).toBeLessThan(2.5);
    // The icon adds no height, and the control stays on its neighbour's line.
    expect(control.height, `${withIcon} height`).toBeCloseTo(plain.height, 1);
    expect(control.top, `${withIcon} top`).toBeCloseTo(plain.top, 1);
  }
});

test("an Icon is a block on its own and alone in a Button; only beside a label is it inline", async ({ page }) => {
  await open(page);
  const display = (sel) => page.locator(sel).first().evaluate((e) => getComputedStyle(e).display);
  // In a plain block parent: a flex parent would report "block" whatever the rule said.
  expect(await display("#icon-alone svg")).toBe("block");
  expect(await display("#btn-icon svg")).toBe("inline-block");
  expect(await display("#chip-icon svg")).toBe("inline-block");
  // Alone in a button it is the block it always was: 20px of glyph, the
  // button's padding and border, and nothing from a line of text.
  await expect(page.locator("#btn-icon-only")).toHaveAttribute("data-icon-only", "");
  await expect(page.locator("#btn-icon")).not.toHaveAttribute("data-icon-only");
  expect(await display("#btn-icon-only svg")).toBe("block");
  const size = await page.locator("#btn-icon-only").evaluate((e) => {
    const s = getComputedStyle(e);
    const r = e.getBoundingClientRect();
    return { height: r.height, expected: 20 + parseFloat(s.paddingTop) + parseFloat(s.paddingBottom) + parseFloat(s.borderTopWidth) + parseFloat(s.borderBottomWidth) };
  });
  expect(size.height).toBeCloseTo(size.expected, 1);
  // An icon the Button can't see is alone (here, inside a fragment) is
  // marked by the caller, and comes out the same size.
  expect(await display("#btn-icon-marked svg")).toBe("block");
  const marked = await page.locator("#btn-icon-marked").evaluate((e) => e.getBoundingClientRect().height);
  expect(marked).toBeCloseTo(size.height, 1);
});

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
