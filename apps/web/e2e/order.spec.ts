import { expect, test, type Page } from "@playwright/test";

import { runSql } from "./database";
import { expectNothingSticksOut } from "./sideways";

const SHOP = "http://localhost:3011";

async function openCheckout(page: Page, slug: string, language = "en") {
  await page.goto(`${SHOP}/${language}/products/${slug}`);
  await page.locator(".product .add-to-bag button").click();
  await page.locator(".product .add-to-bag a").click();
  await page.locator(".check-out button:visible").click();
  await expect(page).toHaveURL(new RegExp(`${SHOP}/${language}/orders/\\d+$`));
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

test("going back to change the bag gives a new checkout with the new total", async ({ page }) => {
  await openCheckout(page, "noon-200");
  const old = page.url();
  await page.getByRole("link", { name: "Back to your bag" }).click();
  await page.getByRole("combobox", { name: "How many: Noon 200" }).selectOption("3");
  await expect(page.locator(".bag-sum dd:visible")).toHaveText("$42");
  await page.getByRole("button", { name: "Check out" }).click();
  await page.getByRole("button", { name: "Pay $42" }).click();
  await expect(page.getByRole("heading", { name: "Paid. Thank you!" })).toBeFocused();
  expect(page.url()).not.toBe(old);
  const paid = await runSql(
    "SELECT amount_cents FROM payments JOIN orders ON orders.id = order_id WHERE sandbox_id = $1",
    [(await page.context().cookies()).find(({ name }) => name === "sandbox")!.value],
  );
  expect(paid).toEqual([{ amount_cents: 4200 }]);
});

test("something that sells out while paying is not charged", async ({ page }) => {
  await openCheckout(page, "postcard-instant");
  await runSql("UPDATE products SET sold_out = true WHERE slug = 'postcard-instant'");
  try {
    await page.getByRole("button", { name: "Pay $149" }).click();
    await expect(page.getByText("Go back to your bag and check out without it.")).toBeVisible();
  } finally {
    await runSql("UPDATE products SET sold_out = false WHERE slug = 'postcard-instant'");
  }
});

test("an order goes from bag to paid in Arabic", async ({ page }) => {
  await openCheckout(page, "midnight-800", "ar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  expect(await page.locator("main").innerText()).not.toMatch(/[a-z]/i); // only what is visible
  await page.getByRole("button", { name: "ادفع 16 دولار" }).click();
  await expect(page.getByRole("heading", { name: "اتدفع. شكرًا ليك!" })).toBeVisible();
  expect(await page.locator("main").innerText()).not.toMatch(/[a-z]/i); // only what is visible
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
  await expect(page.locator("main :is(input:not([type=radio]), textarea):visible")).toHaveCount(0);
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
