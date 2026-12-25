import { expect, test, type Page } from "@playwright/test";

const SHOP = "http://localhost:3011";

/** Names each visible link or button that has something else lying over it. */
async function covered(page: Page) {
  return page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("main :is(a, button, select, label)")]
      .filter((element) => element.checkVisibility({ visibilityProperty: true }))
      .filter((element) => {
        element.scrollIntoView({ block: "center", behavior: "instant" });
        const { x, y, width, height } = element.getBoundingClientRect();
        return [0.15, 0.5, 0.85].some((part) => {
          const top = document.elementFromPoint(x + width / 2, y + height * part);
          return (
            !top || !(element.contains(top) || (top.contains(element) && top.closest("a, label")))
          );
        });
      })
      .map((element) => element.textContent),
  );
}

for (const language of ["en", "ar"]) {
  test(`nothing lies over a link or button (${language})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const check = async () => {
      for (const width of [320, 390, 1440]) {
        await page.setViewportSize({ width, height: 800 });
        expect(await covered(page), `${page.url()} at ${width}px`).toEqual([]);
      }
    };
    for (const path of ["", "/shop", "/bugs", "/on-call", "/products/noon-200"]) {
      await page.goto(`${SHOP}/${language}${path}`);
      await check();
    }
    await page.locator(".product .add-to-bag button").click();
    await page.locator(".product .add-to-bag a").click();
    await expect(page.locator(".check-out button:visible")).toBeVisible();
    await check();
    await page.locator(".check-out button:visible").click();
    await expect(page.locator(".pay-form")).toBeVisible();
    await check();
  });
}
