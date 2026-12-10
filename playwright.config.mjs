import { defineConfig, devices } from "@playwright/test";

// Component tests: every component rendered in a real browser from the
// sources in components/core/, with styles.css. tests/build.mjs bundles the
// fixture page first. See CONTRIBUTING.md, "Every change".
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.mjs",
  globalSetup: "./tests/build.mjs",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: { trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
