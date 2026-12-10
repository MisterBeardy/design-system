// Every control shows a focus ring when the keyboard lands on it. A ring is a
// solid outline at least 2px wide. Each control names where its ring is drawn:
// on itself, on the piece after it (a Switch's track, a Checkbox's box), or on
// the Field row around it.
import { test, expect } from "@playwright/test";
import { PAGE } from "./build.mjs";

const CONTROLS = [
  ["Button", "#btn", "self"],
  ["Input", "#input", "self"],
  ["Select", "#select", "self"],
  ["Textarea", "#textarea", "self"],
  ["Input in a Field", "#field-input", "field"],
  ["Select in a Field", "#field-select", "field"],
  ["Checkbox", "#checkbox", "next"],
  ["Checkbox row", "#checkbox-row", "next"],
  ["Switch", "#switch", "next"],
  ["Row with onClick", "#row-click", "self"],
  ["Row's help button", '[data-fixture="Row"] .ds-row-help', "self"],
  ["Segmented option", '[data-fixture="Segmented"] [role="radio"][aria-checked="true"]', "self"],
  ["Swatch", '[data-fixture="Swatches"] [role="radio"][aria-checked="true"]', "self"],
  ["Banner's close button", "#banner button", "self"],
  ["TabBar tab", '[data-fixture="TabBar"] button >> nth=0', "self"],
  ["SideNav item", '[data-fixture="SideNav"] .ds-sidenav-item >> nth=0', "self"],
  ["Button, danger", "#dialog-open", "self"],
  ["Menu's trigger", "#menu-open", "self"],
  ["Tabs tab", '[data-fixture="Tabs"] [role="tab"][aria-selected="true"]', "self"],
  ["Tooltip's control", "#tip-target", "self"],
];

// How many of the control, the piece after it and its Field row show a ring,
// and whether the expected one does.
const rings = (el, where) => {
  const has = (n) => {
    if (!n) return false;
    const s = getComputedStyle(n);
    return s.outlineStyle !== "none" && parseFloat(s.outlineWidth) >= 2;
  };
  const spots = { self: el, next: el.nextElementSibling, field: el.closest(".ds-field") };
  return { expected: has(spots[where]), count: Object.values(spots).filter(has).length };
};

for (const [name, selector, where] of CONTROLS) {
  test(`focus ring: ${name} (on ${where})`, async ({ page }) => {
    await page.goto(PAGE);
    const control = page.locator(selector);
    expect((await control.evaluate(rings, where)).count, "an outline is drawn before focus").toBe(0);
    // A key press first: the browser shows the ring for keyboard focus only.
    await page.keyboard.press("Tab");
    await control.focus();
    await expect(control).toBeFocused();
    // Exactly one ring, in the expected place: a control in a Field must not
    // draw its own as well as the row's.
    expect(await control.evaluate(rings, where), `${selector} when focused`).toEqual({ expected: true, count: 1 });
  });
}

test("a click does not draw the ring on a Button", async ({ page }) => {
  await page.goto(PAGE);
  await page.locator("#btn").click();
  expect(await page.locator("#btn").evaluate((el) => getComputedStyle(el).outlineStyle)).toBe("none");
});
