// What an app's own stylesheet can and can't do to the system's buttons. The
// reset in core.css keeps a global `button { … }` rule off them; it must not
// also take away the properties that are the app's to set (#163).
import { test, expect } from "@playwright/test";
import { PAGE } from "./build.mjs";

async function open(page, css) {
  await page.goto(PAGE);
  await expect(page.locator("[data-fixture]").last()).toBeVisible();
  await page.addStyleTag({ content: css });
}

const style = (page, id, props) =>
  page.locator(id).evaluate((el, names) => {
    const s = getComputedStyle(el);
    return Object.fromEntries(names.map((n) => [n, s[n]]));
  }, props);

test("a margin utility in a cascade layer reaches a Button", async ({ page }) => {
  // How Tailwind 4 ships its utilities: inside @layer, where any unlayered
  // rule beats them whatever the specificity.
  await open(page, "@layer utilities { .mt-4 { margin-top: 16px } .ml-auto { margin-left: auto } }");
  expect(await style(page, "#btn", ["marginTop"])).toEqual({ marginTop: "0px" });
  await page.locator("#btn").evaluate((el) => el.classList.add("mt-4"));
  expect(await style(page, "#btn", ["marginTop"])).toEqual({ marginTop: "16px" });

  // Every other system button the reset names, where it renders a <button>.
  for (const cls of ["ds-row", "ds-segment", "ds-tab", "ds-tabs-tab", "ds-swatch", "ds-sidenav-item"]) {
    const el = page.locator(`button.${cls}`).first();
    await el.evaluate((e) => e.classList.add("mt-4"));
    expect(await el.evaluate((e) => getComputedStyle(e).marginTop), cls).toBe("16px");
  }

  // ml-auto in a flex row pushes the button to the far end.
  const before = (await page.locator("#btn-off").boundingBox()).x;
  await page.locator("#btn-off").evaluate((el) => el.classList.add("ml-auto"));
  expect((await page.locator("#btn-off").boundingBox()).x).toBeGreaterThan(before);
});

test("an app's global button rule still doesn't restyle a Button", async ({ page }) => {
  await open(
    page,
    "button { text-transform: uppercase; letter-spacing: 2px; box-shadow: 0 2px 4px #000; min-height: 80px; border-radius: 999px }",
  );
  const s = await style(page, "#btn", ["textTransform", "letterSpacing", "boxShadow", "minHeight", "borderTopLeftRadius"]);
  expect(s.textTransform).toBe("none");
  expect(s.letterSpacing).toBe("normal");
  expect(s.boxShadow).toBe("none");
  expect(s.minHeight).toBe("auto");
  expect(s.borderTopLeftRadius).not.toBe("999px");
});
