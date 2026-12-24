import { expect, test, type Page } from "@playwright/test";

import { runSql } from "./database";
import { expectNothingSticksOut } from "./sideways";

const SHOP = "http://localhost:3011";

async function openCheckout(page: Page, slug: string, language = "en") {
  await page.goto(`${SHOP}/${language}/products/${slug}`);
  await page.locator(".product .add-to-bag button").click();
  await page.locator(".product .add-to-bag a").click();
  await page.locator(".check-out button").click();
  await expect(page).toHaveURL(new RegExp(`${SHOP}/${language}/orders/\\d+$`));
  await page.reload(); // Next.js keeps earlier pages hidden in this one, and tests would see them
}

test("a bag becomes a paid order, also after a refused card", async ({ page }) => {
  await openCheckout(page, "noon-200");
  await expect(page.getByText("This is a practice payment.")).toBeVisible();
  await page.getByRole("radio", { name: "Empty card" }).check();
  await page.getByRole("button", { name: "Pay $14" }).click();
  await expect(page.getByText("The bank said no, and nothing was paid.")).toBeVisible();
  await expect(page.locator(".bag-link b")).toHaveText("1");

  await page.getByRole("radio", { name: "Card with money on it" }).check();
  await page.getByRole("button", { name: "Pay $14" }).dblclick();
  const paid = page.getByRole("heading", { name: "Paid. Thank you!" });
  await expect(paid).toBeFocused();
  await expect(page.getByText(/Order number \d+/)).toBeVisible();
  await expect(page.locator(".bag-link b")).toHaveText("0");
  await page.reload();
  await expect(paid).toBeVisible();
  await expect(page.getByRole("button", { name: /Pay/ })).toHaveCount(0);
});

test("an order goes from bag to paid in Arabic", async ({ page }) => {
  await openCheckout(page, "midnight-800", "ar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("main")).not.toContainText(/[a-z]/i);
  await page.getByRole("button", { name: "ادفع 16 دولار" }).click();
  await expect(page.getByRole("heading", { name: "اتدفع. شكرًا ليك!" })).toBeVisible();
  await expect(page.locator("main")).not.toContainText(/[a-z]/i);
});

test("two open tabs that both pay make one payment", async ({ page, context }) => {
  await openCheckout(page, "noon-200");
  const other = await context.newPage();
  await other.goto(page.url());
  const tabs = [page, other];
  await Promise.all(tabs.map((tab) => tab.getByRole("button", { name: "Pay $14" }).click()));
  for (const tab of tabs) {
    await expect(tab.getByRole("heading", { name: "Paid. Thank you!" })).toBeVisible();
  }
  const [{ count }] = await runSql(
    "SELECT count(*)::int AS count FROM payments WHERE order_id = $1",
    [page.url().split("/").pop()],
  );
  expect(count).toBe(1);
});

test("there is nowhere to type a card number", async ({ page }) => {
  await openCheckout(page, "noon-200");
  await expect(
    page.locator("main input:not([type=radio], [type=hidden]), main textarea"),
  ).toHaveCount(0);
});

test("a checkout closes when the bag changes, and strangers cannot open it", async ({
  page,
  browser,
}) => {
  await openCheckout(page, "noon-200");
  const address = page.url();
  const stranger = await (await browser.newContext()).newPage();
  await stranger.goto(address);
  await expect(stranger.getByRole("heading", { name: "This checkout is closed" })).toBeVisible();

  const other = await page.context().newPage();
  await other.goto(`${SHOP}/en/products/midnight-800`);
  await other.locator(".product .add-to-bag button").click();
  await expect(other.locator(".product .add-to-bag a")).toBeVisible();
  await page.getByRole("button", { name: "Pay $14" }).click();
  await expect(page.getByRole("heading", { name: "This checkout is closed" })).toBeVisible();
});

for (const language of ["en", "ar"]) {
  test(`checkout and order fit every screen size (${language})`, async ({ page }) => {
    await openCheckout(page, "cedar-45", language);
    await expectNothingSticksOut(page);
    await page.locator(".pay-form button").click();
    await expect(page.locator(".order-number")).toBeVisible();
    await expectNothingSticksOut(page);
  });
}
