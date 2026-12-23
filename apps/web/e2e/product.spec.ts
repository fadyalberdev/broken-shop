import { expect, test } from "@playwright/test";
import { Client } from "pg";

import { DATABASE_URL } from "../playwright.config";

async function setPrice(cents: number) {
  const db = new Client({ connectionString: DATABASE_URL });
  await db.connect();
  await db.query("UPDATE products SET price_cents = $1 WHERE slug = 'halcyon-35'", [cents]);
  await db.end();
}

test("the page shows the price that is in the database", async ({ page }) => {
  await setPrice(28900);
  await page.goto("http://localhost:3011");
  await expect(page.getByRole("heading", { name: "Halcyon 35 film camera" })).toBeVisible();
  await expect(page.getByText("$289.00")).toBeVisible();

  await setPrice(31550);
  await page.reload();
  await expect(page.getByText("$315.50")).toBeVisible();
});

test("a sleeping server gets a clear message, then the product", async ({ page }) => {
  await page.goto("http://localhost:3012", { waitUntil: "commit" });
  const message = page.getByText("Our free server is waking up");
  await expect(page.getByText("Loading the product")).toBeVisible();
  await expect(message).toBeHidden();
  await expect(message).toBeVisible();
  await expect(page.getByRole("heading", { name: "Sleepy camera" })).toBeVisible();
});

test("a server that is down gets an error with a way to try again", async ({ page }) => {
  await page.goto("http://localhost:3013");
  await expect(page.getByRole("heading", { name: "We can't reach the shop" })).toBeVisible();
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("heading", { name: "We can't reach the shop" })).toBeVisible();
});
