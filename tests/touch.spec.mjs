// What changes on a touch screen (`pointer: coarse`), which the other specs
// never see: they run with a mouse.
import { test, expect } from "@playwright/test";
import { PAGE } from "./build.mjs";

// Every text control a person can type or pick in, bare or boxed.
const TEXT_CONTROLS = ["#input", "#input-invalid", "#select", "#textarea", "#field-input", "#field-error", "#field-select", "#search", "#search-sm"];

const sizes = (page) =>
  page.evaluate((ids) => Object.fromEntries(ids.map((id) => [id, parseFloat(getComputedStyle(document.querySelector(id)).fontSize)])), TEXT_CONTROLS);

test.describe("on a touch screen", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 800 } });

  test("every text control is 16px, so an iPhone does not zoom the page on focus", async ({ page }) => {
    await page.goto(PAGE);
    expect(await page.evaluate(() => matchMedia("(pointer: coarse)").matches)).toBe(true);
    const found = await sizes(page);
    for (const id of TEXT_CONTROLS) expect(found[id], id).toBeGreaterThanOrEqual(16);
    // The page-wide sweep: nothing typed into is smaller, fixtures added later included.
    const small = await page.evaluate(() =>
      [...document.querySelectorAll('input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="hidden"]), select, textarea')]
        .filter((e) => parseFloat(getComputedStyle(e).fontSize) < 16)
        .map((e) => e.id || e.className),
    );
    expect(small).toEqual([]);
  });

  test("nothing scrolls sideways with the larger type", async ({ page }) => {
    await page.goto(PAGE);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(over).toBeLessThanOrEqual(0);
  });
});

test("with a mouse the text controls keep their own sizes", async ({ page }) => {
  await page.goto(PAGE);
  expect(await page.evaluate(() => matchMedia("(pointer: coarse)").matches)).toBe(false);
  const found = await sizes(page);
  expect(found["#input"]).toBe(14);
  expect(found["#select"]).toBe(14);
  expect(found["#textarea"]).toBe(14);
  expect(found["#search"]).toBe(14);
  expect(found["#search-sm"]).toBe(13);
  expect(found["#field-input"]).toBe(13);
  expect(found["#field-select"]).toBe(12);
});
