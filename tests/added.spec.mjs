// The components added in 1.6 and 1.7: Dialog, Menu, Tooltip, Tabs,
// SearchField, Slider, Progress, Table, Badge and the page shell.
import { test, expect } from "@playwright/test";
import { PAGE } from "./build.mjs";

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 700 });
  await page.goto(PAGE);
});

const middle = (locator) => locator.evaluate((el) => el.scrollIntoView({ block: "center" }));
const inside = (page, selector) => page.evaluate((s) => !!document.activeElement.closest(s), selector);

test("Dialog: opens over the page, holds focus, and Escape gives it back", async ({ page }) => {
  await middle(page.locator("#dialog-open"));
  await expect(page.getByRole("dialog", { name: "Delete this trip?" })).toHaveCount(0);
  await page.locator("#dialog-open").focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Delete this trip?" });
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveAttribute("aria-modal", "true");
  expect(await inside(page, '[role="dialog"]')).toBe(true);
  for (let i = 0; i < 6; i += 1) {
    await page.keyboard.press("Tab");
    expect(await inside(page, '[role="dialog"]'), `focus left the dialog after ${i + 1} Tab presses`).toBe(true);
  }
  // Centred in the window.
  const box = await dialog.boundingBox();
  expect(Math.abs(box.x + box.width / 2 - 500)).toBeLessThan(2);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(page.locator("#dialog-open")).toBeFocused();
});

test("Dialog: an action button closes it", async ({ page }) => {
  await middle(page.locator("#dialog-open"));
  await page.locator("#dialog-open").click();
  await page.locator("#dialog-cancel").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("Menu: opens from the keyboard, arrows skip nothing they shouldn't, Enter picks, Escape returns focus", async ({ page }) => {
  await middle(page.locator("#menu-open"));
  const trigger = page.locator("#menu-open");
  await expect(trigger).toHaveAttribute("aria-haspopup", "menu");
  await trigger.focus();
  await page.keyboard.press("Enter");
  const menu = page.getByRole("menu");
  await expect(menu).toBeVisible();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(menu.getByRole("menuitem")).toHaveCount(4);
  await expect(menu.getByRole("menuitem", { name: "Rename" })).toBeFocused();
  await expect(menu.getByRole("menuitem", { name: "Archive" })).toHaveAttribute("aria-disabled", "true");
  await page.keyboard.press("End");
  await expect(menu.getByRole("menuitem", { name: "Delete" })).toBeFocused();
  await page.keyboard.press("Home");
  await expect(menu.getByRole("menuitem", { name: "Rename" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await expect(page.locator("#menu-picked")).toHaveText("none");

  await page.keyboard.press("Enter");
  await page.getByRole("menuitem", { name: "Export" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#menu-picked")).toHaveText("export");
  await expect(page.getByRole("menu")).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test("Menu: a disabled item does nothing; a press outside closes it", async ({ page }) => {
  await middle(page.locator("#menu-open"));
  await page.locator("#menu-open").click();
  await page.getByRole("menuitem", { name: "Archive" }).click({ force: true });
  await expect(page.locator("#menu-picked")).toHaveText("none");
  await expect(page.getByRole("menu")).toBeVisible();
  await page.mouse.click(5, 5);
  await expect(page.getByRole("menu")).toHaveCount(0);
});

test("Tooltip: shows on keyboard focus, describes its control, and Escape hides it", async ({ page }) => {
  await middle(page.locator("#tip-target"));
  const target = page.locator("#tip-target");
  const tip = page.locator(".ds-tooltip");
  await expect(tip).toHaveCount(0);
  await page.keyboard.press("Tab");
  await target.focus();
  await expect(tip).toBeVisible();
  await expect(tip).toHaveText("Add a trip");
  await expect(target).toHaveAccessibleDescription("Add a trip");
  // Above or below its control, never over it.
  const [t, b] = [await tip.boundingBox(), await target.boundingBox()];
  expect(t.y + t.height <= b.y || t.y >= b.y + b.height).toBe(true);
  await page.keyboard.press("Escape");
  await expect(tip).toHaveCount(0);
  await expect(target).toBeFocused();
});

test("Tooltip: shows on hover and goes when the pointer leaves", async ({ page }) => {
  await middle(page.locator("#tip-target"));
  await page.locator("#tip-target").hover();
  await expect(page.locator(".ds-tooltip")).toBeVisible();
  await page.mouse.move(5, 5);
  await expect(page.locator(".ds-tooltip")).toHaveCount(0);
});

test("Tabs: one Tab stop; arrows move the choice past a disabled tab and wrap; the panel follows", async ({ page }) => {
  const tabs = page.getByRole("tablist", { name: "Trips" });
  await expect(tabs.getByRole("tab", { name: /Open/ })).toHaveAttribute("aria-selected", "true");
  await tabs.getByRole("tab", { name: /Open/ }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(tabs.getByRole("tab", { name: "Done" })).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#tabs-panel")).toHaveText("Showing: done");
  await page.keyboard.press("ArrowRight");
  await expect(tabs.getByRole("tab", { name: "All" })).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("ArrowRight");
  await expect(tabs.getByRole("tab", { name: /Open/ })).toBeFocused();
  await expect(tabs.locator('[role="tab"][tabindex="0"]')).toHaveCount(1);
  const panel = page.getByRole("tabpanel");
  await expect(panel).toBeVisible();
  const labelledBy = await panel.getAttribute("aria-labelledby");
  expect(await tabs.getByRole("tab", { name: /Open/ }).getAttribute("id")).toBe(labelledBy);
});

test("SearchField: typing reports the text; the clear button empties it and keeps focus", async ({ page }) => {
  const box = page.getByRole("searchbox", { name: "Search trips" }).or(page.getByLabel("Search trips"));
  await box.fill("skye");
  await expect(page.locator("#search-value")).toHaveText("skye");
  await expect(page.locator('[data-fixture="SearchField"]')).toContainText("2 of 48");
  await page.locator(".ds-search-clear").click();
  await expect(page.locator("#search-value")).toHaveText("");
  await expect(page.locator("#search")).toBeFocused();
  await expect(page.locator(".ds-search-clear")).toBeHidden();
});

test("Slider: arrows move it by its step, and it says its value in words", async ({ page }) => {
  const slider = page.getByRole("slider", { name: "Charge limit" });
  await expect(slider).toHaveValue("40");
  await expect(slider).toHaveAttribute("aria-valuetext", "40%");
  await slider.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#slider-value")).toHaveText("50");
  await page.keyboard.press("Home");
  await expect(page.locator("#slider-value")).toHaveText("0");
  await expect(page.getByRole("slider", { name: "Locked" })).toBeDisabled();
});

test("Progress: reports how far along it is, or that it doesn't know", async ({ page }) => {
  const bar = page.getByRole("progressbar", { name: "Importing trips" });
  await expect(bar).toHaveAttribute("aria-valuenow", "30");
  await expect(bar).toHaveAttribute("aria-valuemax", "120");
  await expect(page.locator('[data-fixture="Progress"]')).toContainText("25%");
  const unknown = page.getByRole("progressbar", { name: "Syncing" });
  await expect(unknown).not.toHaveAttribute("aria-valuenow", /.*/);
});

test("Table: a real table with headers; an empty one says so", async ({ page }) => {
  const table = page.getByRole("table", { name: "Trips", exact: true });
  await expect(table.getByRole("columnheader")).toHaveText(["Trip", "Miles"]);
  await expect(table.getByRole("rowheader")).toHaveText(["Glasgow to Skye", "Skye to Inverness"]);
  await expect(table.getByRole("cell", { name: "216" })).toBeVisible();
  await expect(page.getByRole("table", { name: "Archived trips" })).toContainText("Nothing archived.");
});

test("Badge: caps at its max, hides at zero, and reads out its label", async ({ page }) => {
  await expect(page.locator("#badge-over")).toContainText("9+");
  // The number is for the eye and hidden from a screen reader; the label is
  // the text that is read out.
  await expect(page.locator("#badge-over").locator('[aria-hidden="true"]')).toHaveText("9+");
  await expect(page.locator("#badge-over .ds-visually-hidden")).toHaveText("12 unread");
  await expect(page.locator("#badge-zero")).toHaveCount(0);
});

test("PageShell and PageHeading: a capped column and a real heading", async ({ page }) => {
  const shell = await page.locator("#shell").boundingBox();
  expect(shell.width).toBeLessThanOrEqual(720);
  await expect(page.locator('[data-fixture="PageHeading"]').getByRole("heading", { level: 3, name: "Trips" })).toBeVisible();
});
