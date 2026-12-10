// The things that float: where they open, where focus goes, and how they
// close. A Popover in the wrong place (#108) is exactly what this catches.
import { test, expect } from "@playwright/test";
import { PAGE } from "./build.mjs";

const box = (locator) => locator.evaluate((el) => {
  const r = el.getBoundingClientRect();
  return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, width: r.width, height: r.height };
});

// Put a trigger in the middle of the window, so there is room on every side
// and the panel opens where it would by default.
const middle = (locator) => locator.evaluate((el) => el.scrollIntoView({ block: "center" }));

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 700 });
  await page.goto(PAGE);
});

test.describe("Popover under its trigger", () => {
  test.beforeEach(async ({ page }) => {
    await middle(page.locator("#pop-open"));
  });

  test("opens 6px under the trigger, lined up with its left edge, inside the window", async ({ page }) => {
    await expect(page.getByRole("dialog", { name: "Filter" })).toHaveCount(0);
    await page.locator("#pop-open").click();
    const panel = page.getByRole("dialog", { name: "Filter" });
    await expect(panel).toBeVisible();
    await expect(page.locator("#pop-open")).toHaveAttribute("aria-expanded", "true");
    const [t, p] = [await box(page.locator("#pop-open")), await box(panel)];
    expect(Math.round(p.top - t.bottom)).toBe(6);
    expect(Math.round(p.left - t.left)).toBe(0);
    expect(p.right).toBeLessThanOrEqual(1000);
    expect(p.bottom).toBeLessThanOrEqual(700);
  });

  test("focus moves to its first control, stays inside on Tab, and returns on Escape", async ({ page }) => {
    await page.locator("#pop-open").focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("#pop-first")).toBeFocused();
    const inside = () => page.evaluate(() => !!document.activeElement.closest(".ds-popover"));
    for (let i = 0; i < 5; i += 1) {
      await page.keyboard.press("Tab");
      expect(await inside(), `focus left the popover after ${i + 1} Tab presses`).toBe(true);
    }
    await page.keyboard.press("Shift+Tab");
    expect(await inside()).toBe(true);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: "Filter" })).toHaveCount(0);
    await expect(page.locator("#pop-open")).toBeFocused();
    await expect(page.locator("#pop-open")).not.toHaveAttribute("aria-expanded", "true");
  });

  test("a press outside closes it; its close button closes it", async ({ page }) => {
    await page.locator("#pop-open").click();
    await expect(page.getByRole("dialog", { name: "Filter" })).toBeVisible();
    await page.mouse.click(5, 5);
    await expect(page.getByRole("dialog", { name: "Filter" })).toHaveCount(0);
    await page.locator("#pop-open").click();
    await page.getByRole("dialog", { name: "Filter" }).getByRole("button", { name: "Close" }).click();
    await expect(page.getByRole("dialog", { name: "Filter" })).toHaveCount(0);
  });
});

test("Popover with no room below opens above, and with no room to the right lines up with the right edge", async ({ page }) => {
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.locator("#low-open").click();
  const panel = page.getByRole("dialog", { name: "Up here" });
  await expect(panel).toBeVisible();
  // Placement settles a frame after it opens.
  await expect.poll(async () => Math.round((await box(page.locator("#low-open"))).top - (await box(panel)).bottom)).toBe(6);
  const [t, p] = [await box(page.locator("#low-open")), await box(panel)];
  expect(Math.round(p.right - t.right)).toBe(0);
  expect(p.top).toBeGreaterThanOrEqual(0);
  expect(p.left).toBeGreaterThanOrEqual(0);
});

test.describe("Popover beside an anchor", () => {
  test("sits beside the box it edits, 12px off, tops lined up, and never over it", async ({ page }) => {
    await middle(page.locator("#beside-open"));
    await page.locator("#beside-open").click();
    const panel = page.getByRole("dialog", { name: "Edit the amount" });
    await expect(panel).toBeVisible();
    await expect.poll(async () => (await panel.evaluate((el) => getComputedStyle(el).opacity))).toBe("1");
    const [a, p] = [await box(page.locator("#beside-target")), await box(panel)];
    const right = Math.round(p.left - a.right) === 12;
    const left = Math.round(a.left - p.right) === 12;
    expect(right || left, `panel ${JSON.stringify(p)} is not 12px beside anchor ${JSON.stringify(a)}`).toBe(true);
    expect(Math.round(p.top - a.top)).toBe(0);
    await expect(page.locator("#beside-first")).toBeFocused();
    // The box being edited stays in view: the panel doesn't cover it.
    const overlap = p.left < a.right && p.right > a.left && p.top < a.bottom && p.bottom > a.top;
    expect(overlap).toBe(false);
    await page.keyboard.press("Escape");
    await expect(page.locator("#beside-open")).toBeFocused();
  });

  test("on a phone it becomes a sheet along the bottom edge", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 700 });
    await page.goto(PAGE);
    await page.locator("#beside-open").scrollIntoViewIfNeeded();
    await page.locator("#beside-open").click();
    const panel = page.getByRole("dialog", { name: "Edit the amount" });
    await expect.poll(async () => Math.round((await box(panel)).bottom)).toBe(700);
    const p = await box(panel);
    expect(Math.round(p.left)).toBe(0);
    expect(Math.round(p.width)).toBe(390);
  });
});

test("Sheet: opens along the bottom edge, takes focus, and Escape gives it back", async ({ page }) => {
  await page.locator("#sheet-open").scrollIntoViewIfNeeded();
  await expect(page.getByRole("dialog", { name: "Trip details" })).toHaveCount(0);
  await page.locator("#sheet-open").focus();
  await page.keyboard.press("Enter");
  const sheet = page.getByRole("dialog", { name: "Trip details" });
  await expect(sheet).toBeVisible();
  await expect.poll(async () => Math.round((await box(sheet)).bottom)).toBe(700);
  expect(await page.evaluate(() => !!document.activeElement.closest('[role="dialog"]'))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(sheet).toHaveCount(0);
  await expect(page.locator("#sheet-open")).toBeFocused();
});

test("Toast: announces itself, its action runs, and it goes away on its own", async ({ page }) => {
  await page.locator("#toast-open").scrollIntoViewIfNeeded();
  await page.locator("#toast-open").click();
  const toast = page.getByRole("status").filter({ hasText: "Trip deleted" });
  await expect(toast).toBeVisible();
  const t = await box(toast);
  expect(t.left).toBeGreaterThanOrEqual(0);
  expect(t.right).toBeLessThanOrEqual(1000);
  expect(t.bottom).toBeLessThanOrEqual(700);
  await toast.getByRole("button", { name: "Undo" }).click();
  await expect(page.locator("#toast-undone")).toHaveText("1");
  await page.locator("#toast-open").click();
  await expect(toast).toBeVisible();
  await expect(toast).toBeHidden({ timeout: 8000 });
});
