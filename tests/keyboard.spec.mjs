// The controls do their job from the keyboard, and say the right thing to a
// screen reader while they do.
import { test, expect } from "@playwright/test";
import { PAGE } from "./build.mjs";

test.beforeEach(async ({ page }) => {
  await page.goto(PAGE);
});

test("Button: Enter and Space press it; disabled does nothing", async ({ page }) => {
  await page.locator("#btn").focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Space");
  await expect(page.locator("#btn-count")).toHaveText("2");
  await expect(page.locator("#btn-off")).toBeDisabled();
  await page.locator("#btn-off").click({ force: true });
  await expect(page.locator("#btn-count")).toHaveText("2");
});

test("Switch: Space turns it on and off, and it is a switch with a name", async ({ page }) => {
  const sw = page.getByRole("switch", { name: "Charging" });
  await expect(sw).not.toBeChecked();
  await sw.focus();
  await page.keyboard.press("Space");
  await expect(sw).toBeChecked();
  await page.keyboard.press("Space");
  await expect(sw).not.toBeChecked();
  await expect(page.getByRole("switch", { name: "Locked" })).toBeDisabled();
});

test("Checkbox: Space ticks it, alone and as a row", async ({ page }) => {
  const box = page.getByRole("checkbox", { name: "Send me the monthly summary" });
  await box.focus();
  await page.keyboard.press("Space");
  await expect(box).toBeChecked();
  const row = page.getByRole("checkbox", { name: /Include tolls/ });
  await expect(row).toBeChecked();
  await row.focus();
  await page.keyboard.press("Space");
  await expect(row).not.toBeChecked();
});

test("Select: choosing an option reports its value", async ({ page }) => {
  await page.locator("#select").selectOption("km");
  await expect(page.locator("#select-value")).toHaveText("km");
});

test("Field: the label names the control, and an error is wired to it", async ({ page }) => {
  await expect(page.locator("#field-input")).toHaveAccessibleName("Trip name");
  await expect(page.locator("#field-input")).toHaveValue("Glasgow to Skye");
  const bad = page.locator("#field-error");
  await expect(bad).toHaveAttribute("aria-invalid", "true");
  const describedBy = await bad.getAttribute("aria-describedby");
  expect(describedBy).toBeTruthy();
  await expect(page.locator(`[id="${describedBy}"]`)).toHaveText("Numbers only: take out the km.");
  const help = await page.locator("#field-select").getAttribute("aria-describedby");
  await expect(page.locator(`[id="${help}"]`)).toHaveText("Used on every trip.");
});

test("Row: Enter runs onClick; a disabled row does not; help opens and closes", async ({ page }) => {
  await page.locator("#row-click").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#row-count")).toHaveText("1");
  await page.locator("#row-off").click({ force: true });
  await expect(page.locator("#row-count")).toHaveText("1");
  const help = page.locator('[data-fixture="Row"] .ds-row-help');
  await expect(help).toHaveAttribute("aria-expanded", "false");
  await help.focus();
  await page.keyboard.press("Enter");
  await expect(help).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByText("Distances are rounded when shown, never when stored.")).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page.getByText("Distances are rounded when shown, never when stored.")).toBeHidden();
});

test("Segmented: a radio group; choosing one moves the tick", async ({ page }) => {
  const group = page.getByRole("radiogroup", { name: "Range" });
  await expect(group.getByRole("radio", { name: "Month" })).toBeChecked();
  await group.getByRole("radio", { name: "Year" }).click();
  await expect(page.locator("#segmented-value")).toHaveText("year");
  await expect(group.getByRole("radio", { name: "Year" })).toBeChecked();
  await expect(group.getByRole("radio", { name: "Month" })).not.toBeChecked();
});

test("Segmented: one Tab stop; arrow keys, Home and End move the choice and wrap", async ({ page }) => {
  const group = page.getByRole("radiogroup", { name: "Range" });
  const radio = (name) => group.getByRole("radio", { name });
  await expect(radio("Month")).toHaveAttribute("tabindex", "0");
  await expect(radio("Week")).toHaveAttribute("tabindex", "-1");
  await expect(radio("Year")).toHaveAttribute("tabindex", "-1");
  await radio("Month").focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#segmented-value")).toHaveText("year");
  await expect(radio("Year")).toBeFocused();
  await expect(radio("Year")).toHaveAttribute("tabindex", "0");
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#segmented-value")).toHaveText("week");
  await expect(radio("Week")).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await expect(page.locator("#segmented-value")).toHaveText("year");
  await page.keyboard.press("Home");
  await expect(page.locator("#segmented-value")).toHaveText("week");
  await page.keyboard.press("End");
  await expect(page.locator("#segmented-value")).toHaveText("year");
  // Tab leaves the group in one press from the first option: the options
  // after it are not Tab stops.
  await page.keyboard.press("Home");
  await page.keyboard.press("Tab");
  await expect(group.locator(":focus")).toHaveCount(0);
});

test("Segmented: in a right-to-left page the right arrow goes back", async ({ page }) => {
  await page.evaluate(() => { document.documentElement.dir = "rtl"; });
  const group = page.getByRole("radiogroup", { name: "Range" });
  await group.getByRole("radio", { name: "Month" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#segmented-value")).toHaveText("week");
  await page.keyboard.press("ArrowDown");
  await expect(page.locator("#segmented-value")).toHaveText("month");
});

test("Swatches: arrow keys move the choice and wrap", async ({ page }) => {
  const group = page.getByRole("radiogroup", { name: "Theme" });
  await group.getByRole("radio", { name: "Blue" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#swatches-value")).toHaveText("green");
  await expect(group.getByRole("radio", { name: "Green" })).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator("#swatches-value")).toHaveText("red");
});

test("TabBar and SideNav: choosing an item reports it and marks it current", async ({ page }) => {
  const tabs = page.locator('[data-fixture="TabBar"]');
  await tabs.getByRole("button", { name: "Stats" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#tabbar-value")).toHaveText("stats");
  await expect(tabs.getByRole("button", { name: "Stats" })).toHaveAttribute("aria-current", "page");
  await expect(tabs.getByRole("button", { name: "Trips" })).not.toHaveAttribute("aria-current", "page");
  const nav = page.locator('[data-fixture="SideNav"]');
  await nav.locator(".ds-sidenav-item", { hasText: "Vehicle" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#sidenav-value")).toHaveText("vehicle");
  await expect(nav.locator(".ds-sidenav-item", { hasText: "Vehicle" })).toHaveAttribute("aria-current", "page");
});

test("Input and Textarea: typing reaches the app", async ({ page }) => {
  await page.locator("#field-input").fill("Skye and back");
  await expect(page.locator("#field-input")).toHaveValue("Skye and back");
  await page.locator("#textarea").focus();
  await page.keyboard.type("Two stops");
  await expect(page.locator("#textarea")).toHaveValue("Two stops");
});

test("Banner: a danger banner is an alert", async ({ page }) => {
  await expect(page.locator("#banner-danger")).toHaveRole("alert");
  await expect(page.locator('[data-fixture="Banner"]').getByRole("status").first()).toBeVisible();
});

test("Banner: the close button closes it; ErrorState: retry runs", async ({ page }) => {
  await expect(page.locator("#banner")).toBeVisible();
  await page.locator("#banner").getByRole("button").click();
  await expect(page.locator("#banner")).toHaveCount(0);
  await page.locator('[data-fixture="ErrorState"]').getByRole("button").click();
  await expect(page.locator("#retry-count")).toHaveText("1");
});

test("Skeleton: says it is loading", async ({ page }) => {
  const loading = page.locator('[data-fixture="Skeleton"]').getByRole("status");
  await expect(loading).toHaveText("Loading trips");
  await expect(loading).toHaveAttribute("aria-busy", "true");
});
