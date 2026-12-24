import { expect, test, type Page } from "@playwright/test";

import { expectNothingSticksOut } from "./sideways";

const SHOP = "http://localhost:3011";

/** Each check below runs twice: right with the bug off, and wrong in a known way with it on. */
async function shopWith(page: Page, bug: string, on: boolean) {
  await page.goto(`${SHOP}/en/bugs`);
  const button = page.getByRole("switch", { name: bug });
  await expect(button).toHaveAttribute("aria-checked", "false");
  if (on) {
    await button.click();
    await expect(button).toHaveAttribute("aria-checked", "true");
  }
}

async function fillBag(page: Page, language = "en") {
  await page.goto(`${SHOP}/${language}/products/noon-200`);
  await page.locator(".product .add-to-bag button").click();
  await page.locator(".product .add-to-bag a").click();
  await expect(page.locator(".check-out:visible")).toBeVisible();
}

async function useCoupon(page: Page) {
  await page.locator("#coupon:visible").fill("KADR10");
  await page.locator("#coupon:visible").press("Enter");
  await expect(page.locator(".bag-total:visible dl > div")).toHaveCount(3);
}

for (const [on, charged] of [
  [false, "$14"],
  [true, "$28"],
] as const) {
  test(`pressing "Pay" twice, double charge ${on ? "on" : "off"}`, async ({ page }) => {
    await shopWith(page, "Double charge", on);
    await fillBag(page);
    await page.locator(".check-out button:visible").click();
    await page.getByRole("button", { name: "Pay $14" }).dblclick();
    await expect(page.getByRole("heading", { name: "Paid. Thank you!" })).toBeVisible();
    await expect(page.locator(".bag-sum dd:visible")).toHaveText("$14");
    await expect(page.locator(".charged b")).toHaveText(charged);
    await page.waitForLoadState("networkidle"); // nothing may still be on its way
    await page.reload();
    await expect(page.locator(".charged b")).toHaveText(charged);
  });
}

for (const [on, total] of [
  [false, "$37.80"],
  [true, "$34.02"],
] as const) {
  test(`editing the bag after the coupon, repeated coupon ${on ? "on" : "off"}`, async ({
    page,
  }) => {
    await shopWith(page, "Repeated coupon", on);
    await fillBag(page);
    await useCoupon(page);
    await expect(page.locator(".bag-sum dd:visible")).toHaveText("$12.60");
    await page.getByRole("combobox", { name: "How many: Noon 200" }).selectOption("3");
    await expect(page.locator(".bag-sum dd:visible")).toHaveText(total);
  });
}

/** Measures what a reader sees, not which styles are there. */
async function layoutMistakes(page: Page) {
  return page.evaluate(() => {
    const main = [...document.querySelectorAll<HTMLElement>(".bag-page")].find((element) =>
      element.checkVisibility(),
    )!;
    const all = (selector: string) => [...main.querySelectorAll<HTMLElement>(selector)];
    const boxOf = (node: Node, from: number, to: number) => {
      const range = document.createRange();
      range.setStart(node, from);
      range.setEnd(node, to);
      return range.getBoundingClientRect();
    };
    const rtl = getComputedStyle(main).direction === "rtl";
    const mistakes: string[] = [];

    const arrow = main.querySelector(".back-link svg")!;
    if ((getComputedStyle(arrow).scale === "-1 1") !== rtl) mistakes.push("arrow");

    if (all("dt, label span").some((label) => label.scrollWidth > label.clientWidth)) {
      mistakes.push("cut-off words");
    }

    const price = all("dd").find((dd) => dd.textContent.includes("−"))!.firstChild!;
    const minus = price.textContent!.indexOf("−");
    const digit = price.textContent!.search(/\d/);
    if (boxOf(price, minus, minus + 1).left > boxOf(price, digit, digit + 1).left) {
      mistakes.push("minus sign");
    }

    const title = main.querySelector("h1")!;
    const text = boxOf(title.firstChild!, 0, title.textContent.length);
    const box = title.getBoundingClientRect();
    const [before, after] = [text.left - box.left, box.right - text.right];
    if (rtl ? after > before : before > after) mistakes.push("text on the wrong side");
    return mistakes;
  });
}

for (const [language, on, mistakes] of [
  ["ar", false, []],
  ["ar", true, ["arrow", "cut-off words", "minus sign", "text on the wrong side"]],
  ["en", true, []],
] as const) {
  test(`checkout in ${language}, broken Arabic ${on ? "on" : "off"}`, async ({ page }) => {
    await shopWith(page, "Broken Arabic checkout", on);
    await fillBag(page, language);
    await useCoupon(page);
    await page.locator(".check-out button:visible").click();
    await expect(page.locator(".pay-form:visible")).toBeVisible();
    for (const width of [320, 390, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      expect(await layoutMistakes(page), `at ${width}px`).toEqual(mistakes);
    }
  });
}

test("a bug is announced on every page, only to the visitor who switched it on", async ({
  page,
  browser,
}) => {
  await shopWith(page, "Double charge", true);
  const stranger = await (await browser.newContext()).newPage();
  for (const path of ["", "/shop", "/products/noon-200", "/bag", "/bugs"]) {
    await page.goto(`${SHOP}/en${path}`);
    await expect(page.locator(".bug-notice")).toContainText("Double charge");
    await stranger.goto(`${SHOP}/en${path}`);
    await expect(stranger.locator(".bag-link b")).toHaveText("0"); // the page has its answers
    await expect(stranger.locator(".bug-notice")).toHaveCount(0);
  }
  await expect(stranger.getByRole("switch", { checked: true })).toHaveCount(0);

  await page.goto(`${SHOP}/en`);
  await page.getByRole("link", { name: "Switch it off" }).click();
  await page.getByRole("switch", { name: "Double charge" }).click();
  await expect(page.locator(".bug-notice")).toHaveCount(0);
});

for (const language of ["en", "ar"]) {
  test(`the switches fit every screen size (${language})`, async ({ page }) => {
    await page.goto(`${SHOP}/${language}/bugs`);
    for (const button of await page.getByRole("switch").all()) {
      await button.click();
      await expect(button).toHaveAttribute("aria-checked", "true");
    }
    await expectNothingSticksOut(page);
  });
}
