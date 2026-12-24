import { expect, test, type Page } from "@playwright/test";

import { runSql } from "./database";

const SHOP = "http://localhost:3011";

const bagCount = (page: Page) => page.locator(".bag-link b");
const total = (page: Page) => page.locator(".bag-sum dd");

async function add(page: Page, slug: string, language = "en") {
  await page.goto(`${SHOP}/${language}/products/${slug}`);
  await page.locator(".product .add-to-bag button").click();
  await expect(page.locator(".product .add-to-bag a")).toBeVisible();
}

test("a visitor fills the bag, changes it and uses the coupon", async ({ page }) => {
  await page.goto(`${SHOP}/en/shop?category=film`);
  await expect(bagCount(page)).toHaveText("0");
  await page.getByRole("button", { name: "Add Noon 200 to bag" }).click();
  await expect(bagCount(page)).toHaveText("1");
  await page.getByRole("button", { name: "Add Midnight 800 to bag" }).click();
  await expect(bagCount(page)).toHaveText("2");

  await page.getByRole("banner").getByRole("link", { name: /Bag/ }).click();
  await expect(page).toHaveURL(`${SHOP}/en/bag`);
  await expect(page.locator(".bag-line")).toHaveCount(2);
  await expect(total(page)).toHaveText("$30");

  await page.getByRole("combobox", { name: "How many: Midnight 800" }).selectOption("5");
  await expect(total(page)).toHaveText("$94");
  await expect(bagCount(page)).toHaveText("6");

  const code = page.getByRole("textbox", { name: "Coupon code" });
  await code.fill("FREE");
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(page.getByText("We don't know this code.")).toBeVisible();
  await expect(code).toHaveValue("FREE");
  await expect(total(page)).toHaveText("$94");

  await code.fill("kadr10");
  await code.press("Enter");
  await expect(total(page)).toHaveText("$84.60");
  await expect(page.getByText("−$9.40")).toBeVisible();

  // Editing after the coupon: still ten percent of the new amount, not ten percent more.
  await page.getByRole("combobox", { name: "How many: Midnight 800" }).selectOption("1");
  await expect(total(page)).toHaveText("$27");
  await page.reload();
  await expect(total(page)).toHaveText("$27");

  await page.getByRole("button", { name: "Remove Noon 200" }).click();
  await expect(total(page)).toHaveText("$14.40");
  await expect(page.getByRole("heading", { name: "Your bag" })).toBeFocused();
  await page.getByRole("button", { name: "Remove coupon" }).click();
  await expect(total(page)).toHaveText("$16");
  await page.getByRole("button", { name: "Remove Midnight 800" }).click();
  await expect(page.getByText("Your bag is empty")).toBeVisible();
  await expect(bagCount(page)).toHaveText("0");
});

test("two browsers never see each other's bags", async ({ browser }) => {
  const [first, second] = await Promise.all(
    [0, 1].map(async () => (await browser.newContext()).newPage()),
  );
  await Promise.all([add(first, "cedar-45"), add(second, "noon-200")]);
  await Promise.all([first, second].map((page) => page.goto(`${SHOP}/en/bag`)));
  await expect(first.locator(".bag-line")).toHaveCount(1);
  await expect(first.locator(".bag-line")).toContainText("Cedar");
  await expect(second.locator(".bag-line")).toHaveCount(1);
  await expect(second.locator(".bag-line")).toContainText("Noon 200");

  const cookies = await first.context().cookies();
  expect(cookies.find(({ name }) => name === "sandbox")).toMatchObject({
    httpOnly: true,
    secure: true,
    sameSite: "Lax",
  });
});

test("the bag is the same in Arabic", async ({ page }) => {
  await add(page, "noon-200", "ar");
  await page.locator(".product .add-to-bag a").click();
  await expect(page).toHaveURL(`${SHOP}/ar/bag`);
  await page.getByRole("textbox", { name: "كود الخصم" }).fill("KADR10");
  await page.getByRole("button", { name: "فعّل" }).click();
  await expect(total(page)).toHaveText("12.60 دولار");
  await page.getByRole("link", { name: "English" }).click();
  await expect(total(page)).toHaveText("$12.60");
});

test("the whole first roll kit goes in with one button", async ({ page }) => {
  await page.goto(`${SHOP}/en`);
  await page.getByRole("button", { name: "Add all three" }).click();
  await expect(bagCount(page)).toHaveText("3");
});

test("something sold out can be seen but not added", async ({ page }) => {
  await page.goto(`${SHOP}/en/products/boxwood-66`);
  await expect(page.locator(".product").getByText("Sold out")).toBeVisible();
  await expect(page.getByRole("button", { name: "Add to bag", exact: true })).toHaveCount(0);
  await page.goto(`${SHOP}/en/shop`);
  await expect(page.getByRole("button", { name: "Add Cedar 4×5 to bag" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Add Boxwood/ })).toHaveCount(0);
});

test("something that sells out in the bag is not charged", async ({ page }) => {
  await add(page, "noon-200");
  await add(page, "stilt-tripod");
  await runSql("UPDATE products SET sold_out = true WHERE slug = 'stilt-tripod'");
  try {
    await page.goto(`${SHOP}/en/bag`);
    await expect(page.getByText("This just sold out")).toBeVisible();
    await expect(total(page)).toHaveText("$14");
  } finally {
    await runSql("UPDATE products SET sold_out = false WHERE slug = 'stilt-tripod'");
  }
});

test("a bag that was thrown away starts again empty", async ({ page, context }) => {
  await add(page, "noon-200");
  const { value } = (await context.cookies()).find(({ name }) => name === "sandbox")!;
  await runSql("UPDATE sandboxes SET created_at = now() - interval '8 days' WHERE id = $1", [
    value,
  ]);
  await page.goto(`${SHOP}/en/bag`);
  await expect(page.getByText("Your bag is empty")).toBeVisible();
  await add(page, "midnight-800");
  await expect(bagCount(page)).toHaveText("1");
});

for (const language of ["en", "ar"]) {
  test(`a full bag fits every screen size (${language})`, async ({ page }) => {
    await add(page, "canvas-carry", language);
    await add(page, "cedar-45", language);
    await page.goto(`${SHOP}/${language}/bag`);
    await page.getByRole("combobox").first().selectOption("9"); // a long total
    await page.locator("#coupon").fill("KADR10");
    await page.locator("#coupon").press("Enter");
    await expect(page.locator(".bag-total dl > div")).toHaveCount(3);
    for (const width of [320, 390, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      // The page hides what sticks out, so measure the boxes themselves and not the scroll width.
      const outside = await page.locator(".bag-grid, .bag-grid *").evaluateAll(
        (all) =>
          all.filter((one) => {
            const { left, right } = one.getBoundingClientRect();
            return left < 0 || right > document.documentElement.clientWidth;
          }).length,
      );
      expect(outside, `${width}px`).toBe(0);
    }
  });
}

test("adding while the server is down says so", async ({ page }) => {
  await page.goto("http://localhost:3013/en");
  await page.getByRole("button", { name: "Add all three" }).click();
  await expect(page.getByText("That didn't work. Please try again.")).toBeVisible();
});
