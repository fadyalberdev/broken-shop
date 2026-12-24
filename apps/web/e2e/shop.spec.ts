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

const productLinks = (page: Page) => page.locator("main .card");

test("the page shows the price that is in the database", async ({ page }) => {
  await setPrice(28900);
  await page.goto(`${SHOP}/en/products/halcyon-35`);
  await expect(page.getByRole("heading", { name: "Halcyon 35", level: 1 })).toBeVisible();
  await expect(page.getByText("$289")).toBeVisible();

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

  await page.getByRole("link", { name: "ادخل المحل" }).click();
  await expect(page).toHaveURL(`${SHOP}/ar/shop`);
  await expect(productLinks(page)).toHaveCount(PRODUCT_COUNT);

  await page.getByRole("link", { name: "سيدار" }).click();
  await expect(page).toHaveURL(`${SHOP}/ar/products/cedar-45`);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("سيدار");
  await expect(page).toHaveTitle(/سيدار.*كادر/);

  await page.getByRole("banner").getByRole("link", { name: "المحل" }).click();
  await expect(page).toHaveURL(`${SHOP}/ar/shop`);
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

test("no English words are left on the Arabic pages", async ({ page }) => {
  test.slow();
  await page.goto(`${SHOP}/ar/shop`);
  await expect(productLinks(page)).toHaveCount(PRODUCT_COUNT);
  const products = await productLinks(page).evaluateAll((links) =>
    links.map((link) => link.getAttribute("href")!),
  );
  for (const path of ["/ar", "/ar/shop", ...products]) {
    await page.goto(SHOP + path, { waitUntil: "networkidle" });
    // textContent also sees closed answers. Scripts are not text for people.
    const text = await page
      .locator("main :not(script, style), footer")
      .evaluateAll((all) =>
        all.flatMap((one) => [
          one.getAttribute("aria-label") ?? "",
          one.getAttribute("alt") ?? "",
          ...[...one.childNodes]
            .filter((node) => node.nodeType === 3)
            .map((n) => n.nodeValue ?? ""),
        ]),
      );
    // "f" is the sign for a lens opening and is written the same way in Arabic.
    const words = text.join(" ").match(/[a-z]+/gi) ?? [];
    expect(
      words.filter((word) => word !== "f"),
      path,
    ).toEqual([]);
  }
});

test("every product has a photo", async ({ page }) => {
  await page.goto(`${SHOP}/en/shop`);
  await expect(productLinks(page)).toHaveCount(PRODUCT_COUNT);
  await expect(page.locator("main .card img")).toHaveCount(PRODUCT_COUNT);
});

test("the shop shows one kind of product, and the choice can be shared", async ({ page }) => {
  await page.goto(`${SHOP}/en`);
  await page.locator("main").getByRole("link", { name: "Film 2 films" }).click();
  await expect(page).toHaveURL(`${SHOP}/en/shop?category=film`);
  await expect(productLinks(page)).toHaveCount(2);

  await page.getByRole("button", { name: "Gear 3" }).click();
  await expect(page).toHaveURL(`${SHOP}/en/shop?category=gear`);
  await expect(productLinks(page)).toHaveCount(3);
  await page.reload();
  await expect(page.getByRole("button", { name: "Gear 3" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(productLinks(page)).toHaveCount(3);

  await page.getByRole("button", { name: "Everything" }).click();
  await expect(productLinks(page)).toHaveCount(PRODUCT_COUNT);
});

test("the home page tells what to carry for each light", async ({ page }) => {
  await page.goto(`${SHOP}/en`);
  const day = page.locator(".day");
  await expect(day.getByRole("heading", { name: "What light are you in?" })).toBeHidden();

  await page.getByRole("banner").getByRole("link", { name: "Find your light" }).click();
  await expect(day.getByRole("link", { name: "Stilt tripod" })).toBeVisible();
  await day.getByRole("button", { name: "Night" }).click();
  await expect(day.getByRole("link", { name: "Midnight 800" })).toBeVisible();
  await expect(day.getByRole("link", { name: "Stilt tripod" })).toBeHidden();
});

test("the menu finds the light from another page", async ({ page }) => {
  await page.goto(`${SHOP}/ar/products/cedar-45`);
  await page.getByRole("banner").getByRole("link", { name: "اعرف نورك" }).click();
  await expect(page.locator(".day").getByRole("link", { name: "ترايبود ستيلت" })).toBeVisible();
});

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`scrolling plays the day and the camera tour (motion: ${reducedMotion})`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto(`${SHOP}/en`);
    const day = page.locator(".day");
    const seen = new Set<string>();
    for (let step = 0; step < 60; step++) {
      await page.mouse.wheel(0, 200);
      await page.waitForTimeout(50);
      const chosen = day.locator('button[aria-pressed="true"]');
      if (await chosen.isVisible()) seen.add(await chosen.innerText());
    }
    expect([...seen]).toEqual(["Dawn", "Noon", "Golden hour", "Night"]);

    const tour = page.locator(".tour");
    await tour.getByRole("button", { name: "Lens" }).click();
    await expect(tour.getByText("It has its own shutter.")).toBeVisible();
    await expect(tour.getByRole("button", { name: "Lens" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });
}

test("the price of the first roll kit follows the database", async ({ page }) => {
  await page.goto(`${SHOP}/en`);
  await expect(page.locator("#kit").getByText("$398")).toBeVisible();
});

test("a visitor can set the camera with the keyboard and take a photo", async ({ page }) => {
  await page.goto(`${SHOP}/en/products/halcyon-35`);
  const tool = page.locator("#try");
  await expect(tool.getByText("Too dark")).toBeVisible();
  const shutter = tool.getByRole("slider", { name: "Shutter" });
  await shutter.press("ArrowLeft");
  await shutter.press("ArrowLeft");
  await expect(shutter).toHaveAttribute("aria-valuetext", "1/60");
  await tool.getByRole("button", { name: "Take the photo" }).click();
  await expect(tool.getByRole("status")).toContainText("Photo 1:");
  await expect(tool.getByRole("status")).not.toContainText("dark");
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
  ["ar", "الصفحة دي مش عندنا"],
]) {
  test(`unknown pages and products get a clear answer (${language})`, async ({ page }) => {
    for (const path of ["products/nothing", "nothing/at/all"]) {
      await page.goto(`${SHOP}/${language}/${path}`);
      await expect(page.getByRole("heading", { name: title })).toBeVisible();
    }
  });

  test(`nothing sticks out sideways on any screen size (${language})`, async ({ page }) => {
    for (const path of ["", "/shop", "/products/halcyon-35", "/products/midnight-800"]) {
      await page.goto(`${SHOP}/${language}${path}`);
      await expect(page.locator("main h1")).toBeVisible();
      if (path === "/shop") await expect(productLinks(page)).toHaveCount(PRODUCT_COUNT);
      for (const width of [320, 390, 768, 1024, 1440, 1920]) {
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
  await page.goto("http://localhost:3012/en/shop", { waitUntil: "commit" });
  const message = page.getByText("Our free server is waking up");
  await expect(page.getByText("Loading the shop")).toBeVisible();
  await expect(message).toBeHidden();
  await expect(message).toBeVisible();
  await expect(page.getByRole("link", { name: "Sleepy camera" })).toBeVisible();
});

test("a server that is down gets an error with a way to try again", async ({ page }) => {
  for (const [path, title, button] of [
    ["en/shop", "We can't reach the shop right now", "Try again"],
    ["ar/products/halcyon-35", "مش عارفين نفتح المحل دلوقتي", "جرّب تاني"],
  ]) {
    await page.goto(`http://localhost:3013/${path}`);
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
    await page.getByRole("button", { name: button }).click();
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
  }
});

test("the home page opens even when the server is down", async ({ page }) => {
  await page.goto("http://localhost:3013/en", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Everything for your first roll" })).toBeVisible();
  await page.getByRole("link", { name: "See the shop" }).click();
  await expect(page.getByRole("heading", { name: "We can't reach the shop" })).toBeVisible();
});
