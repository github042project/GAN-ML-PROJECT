import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const routes = [
  { path: "/", heading: "The model that taught a computer to imagine." },
  { path: "/learn", heading: "Learn the shape of the game." },
  { path: "/playground", heading: "The playground." },
  { path: "/build", heading: "How we built the little machine." },
  { path: "/next", heading: "What comes after the game?" },
  { path: "/team", heading: "Three students, one seminar." },
];

for (const route of routes) {
  test(`loads ${route.path}`, async ({ page }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(route.path);
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(route.heading);
    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);
    expect(pageErrors).toEqual([]);
    const accessibilityScan = await new AxeBuilder({ page }).analyze();
    expect(accessibilityScan.violations).toEqual([]);
  });
}

test("reopens a visited route offline", async ({ browser, baseURL }) => {
  if (!baseURL) throw new Error("Playwright baseURL must be configured.");

  const context = await browser.newContext();
  const page = await context.newPage();
  try {
    await page.goto(`${baseURL}/team`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Three students, one seminar.",
    );
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Three students, one seminar.",
    );
    await context.setOffline(true);
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Three students, one seminar.",
    );
  } finally {
    await context.setOffline(false);
    await context.close();
  }
});
