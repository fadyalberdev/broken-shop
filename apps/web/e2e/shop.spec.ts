import { expect, test, type Page } from "@playwright/test";
import { Client } from "pg";

import { DATABASE_URL } from "../playwright.config";

const SHOP = "http://localhost:3011";
const PRODUCT_COUNT = 12;

async function setPrice(cents: number) {
  const db = new Client({ connectionString: DATABASE_URL });
  await db.connect();
  await db.query("UPDATE products SET price_cents = $1 WHERE slug = 'halcyon-35'", [cents]);
  await db.end();
}

const productLinks = (page: Page) => page.locator("main li a");

test("the page shows the price that is in the database", async ({ page }) => {
  await setPrice(28900);
  await page.goto(`${SHOP}/en/products/halcyon-35`);
  await expect(page.getByRole("heading", { name: "Halcyon 35 film camera" })).toBeVisible();
  await expect(page.getByText("$289.00")).toBeVisible();

  await setPrice(31550);
  await page.reload();
  await expect(page.getByText("$315.50")).toBeVisible();
  await page.goto(`${SHOP}/ar/products/halcyon-35`);
  await expect(page.getByText("315.50 دولار")).toBeVisible();
  await setPrice(28900);
});

test("a visitor can browse in Arabic, and the language stays", async ({ page }) => {
  await page.goto(`${SHOP}/ar`);
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await expect(productLinks(page)).toHaveCount(PRODUCT_COUNT);

  await page.getByRole("link", { name: "كاميرا سيدار" }).click();
  await expect(page).toHaveURL(`${SHOP}/ar/products/cedar-45`);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("سيدار");
  await expect(page).toHaveTitle(/سيدار.*كادر/);

  await page.getByRole("link", { name: "كل المنتجات" }).click();
  await expect(page).toHaveURL(`${SHOP}/ar`);
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
});

test("the language switch keeps the product, and the choice is remembered", async ({ page }) => {
  await page.goto(`${SHOP}/ar/products/cedar-45`);
  await page.getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL(`${SHOP}/en/products/cedar-45`);
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Cedar");

  await page.goto(SHOP);
  await expect(page).toHaveURL(`${SHOP}/en`);
  await page.getByRole("link", { name: "العربية" }).click();
  await expect(page).toHaveURL(`${SHOP}/ar`);
  await page.goto(SHOP);
  await expect(page).toHaveURL(`${SHOP}/ar`);
});

test("no English words are left on the Arabic list", async ({ page }) => {
  await page.goto(`${SHOP}/ar`);
  await expect(productLinks(page)).toHaveCount(PRODUCT_COUNT);
  const text = await page.locator("main, footer").allInnerTexts();
  // "f" is the sign for a lens opening and is written the same way in Arabic.
  expect(
    text
      .join(" ")
      .match(/[a-z]+/gi)
      ?.filter((word) => word !== "f") ?? [],
  ).toEqual([]);
});

test("every product has a photo", async ({ page }) => {
  await page.goto(`${SHOP}/en`);
  await expect(productLinks(page)).toHaveCount(PRODUCT_COUNT);
  await expect(page.locator("main li img")).toHaveCount(PRODUCT_COUNT);
});

test.describe("a browser set to Arabic", () => {
  test.use({ locale: "ar-EG" });
  test("starts in Arabic", async ({ page }) => {
    await page.goto(SHOP);
    await expect(page).toHaveURL(`${SHOP}/ar`);
  });
});

for (const [language, title] of [
  ["en", "This page is not in the shop"],
  ["ar", "هذه الصفحة ليست في المتجر"],
]) {
  test(`unknown pages and products get a clear answer (${language})`, async ({ page }) => {
    for (const path of ["products/nothing", "nothing/at/all"]) {
      await page.goto(`${SHOP}/${language}/${path}`);
      await expect(page.getByRole("heading", { name: title })).toBeVisible();
    }
  });

  test(`nothing sticks out sideways on any screen size (${language})`, async ({ page }) => {
    for (const path of ["", "/products/cedar-45", "/products/midnight-800"]) {
      await page.goto(`${SHOP}/${language}${path}`);
      await expect(page.locator("main h1")).toBeVisible();
      if (!path) await expect(productLinks(page)).toHaveCount(PRODUCT_COUNT);
      for (const width of [320, 390, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 800 });
        const extra = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(extra, `${path || "home"} at ${width}px`).toBe(0);
      }
    }
  });
}

test("a sleeping server gets a clear message, then the products", async ({ page }) => {
  await page.goto("http://localhost:3012/en", { waitUntil: "commit" });
  const message = page.getByText("Our free server is waking up");
  await expect(page.getByText("Loading the shop")).toBeVisible();
  await expect(message).toBeHidden();
  await expect(message).toBeVisible();
  await expect(page.getByRole("link", { name: "Sleepy camera" })).toBeVisible();
});

test("a server that is down gets an error with a way to try again", async ({ page }) => {
  for (const [path, title, button] of [
    ["en", "We can't reach the shop right now", "Try again"],
    ["ar/products/halcyon-35", "لا يمكننا الوصول إلى المتجر الآن", "حاول مرة أخرى"],
  ]) {
    await page.goto(`http://localhost:3013/${path}`);
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
    await page.getByRole("button", { name: button }).click();
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
  }
});
