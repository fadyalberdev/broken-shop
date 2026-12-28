import { expect, test, type Page } from "@playwright/test";

import { expectNothingSticksOut } from "./sideways";

const GAME = "http://localhost:3011/en/on-call?night=4821";

test.describe.configure({ mode: "parallel" });

const press = (page: Page, name: string | RegExp) => page.getByRole("button", { name }).click();
const cause = (page: Page) => page.locator(".lamps > div").first();
const damage = (page: Page) => page.locator(".lamps > div").last();

async function startShift(page: Page) {
  await page.goto(GAME);
  await press(page, "Start the shift");
  await expect(page.locator(".letter")).toHaveCount(3);
}

/** Makes the page's own clock run fast. The database keeps its normal speed. */
async function hurryUntil(page: Page, check: () => Promise<void>) {
  await expect(async () => {
    await page.clock.runFor(1000);
    await check();
  }).toPass({ intervals: [20], timeout: 25_000 });
}

test("a robot player finishes a shift with clicks only", async ({ page }) => {
  const databaseFiles: string[] = [];
  page.on("request", (request) => {
    if (/\.data(\.gz)?$/.test(request.url())) databaseFiles.push(request.url());
  });
  await startShift(page);
  await press(page, "Look into it");
  for (const question of [/ order\?/, / pay\?/, /What happened/, /Is it only/])
    await press(page, question);
  expect(databaseFiles).toEqual(["http://localhost:3011/on-call/pglite.data.gz"]); // packed only
  await expect(page.locator(".receipt")).toHaveCount(4);
  await expect(page.getByText("3 seconds apart")).toBeVisible();
  await press(page, "I know what to fix");
  await press(page, /One order, one payment/);
  await expect(cause(page)).toContainText("Stopped");
  await expect(damage(page)).toContainText("3 people are missing money");
  await press(page, /Send the extra money back/);
  await expect(damage(page)).toContainText("Everyone has their money back");
  await press(page, "Answer the customers");
  await page.locator(".replies li", { hasText: "our mistake" }).getByRole("button").click();
  await expect(page.getByRole("heading", { name: /^Fixed in \d:\d\d$/ })).toBeVisible();
  await expect(page.getByText("Nobody gave up")).toBeVisible();
  await expect(page.getByText("Answer: 10 out of 10")).toBeVisible();
  await expect(page.getByText("That was a clean shift")).toBeVisible();
});

/** Fixes everything, and opens the box for an own answer. */
async function startWriting(page: Page) {
  await startShift(page);
  await press(page, "Fix");
  await press(page, /One order, one payment/);
  await expect(cause(page)).toContainText("Stopped");
  await press(page, /Send the extra money back/);
  await press(page, "Answer the customers");
  await press(page, "Write my own");
  const box = page.getByLabel("Your answer to everyone");
  await expect(box).toBeFocused();
  return box;
}

test("a player writes an answer and sees every point of it", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const box = await startWriting(page);
  await expect(page.getByText("The clock is stopped.")).toBeVisible();

  const problem = page.locator("#own-problem"); // Next.js has a hidden alert of its own
  await press(page, "Send my answer");
  await expect(problem).toHaveText("Write at least a few words first.");
  await box.fill("خصمنا منك مرتين بالغلط");
  await press(page, "Send my answer");
  await expect(problem).toContainText("only read English");

  await box.fill("We’ve charged you 2 times.");
  await press(page, "Look"); // going back to read something again must not lose the text
  await press(page, "Answer");
  await expect(box).toHaveValue("We’ve charged you 2 times.");
  await box.fill("We’ve charged you 2 times. The money is already in your account!");
  await expectNothingSticksOut(page);
  await press(page, "Send my answer");

  await expect(page.getByText("Answer: 0 out of 10")).toBeVisible();
  const points = page.locator(".answer-score li");
  await expect(points).toHaveCount(6);
  await expect(points.first()).toContainText("4 points lost");
  await expect(points.first()).toContainText("The money is already in your account");
  await expect(points.nth(1)).toContainText("2 of 2 points");
  await expect(points.nth(1)).toContainText("We’ve charged you 2 times");
  await expect(points.last()).toContainText("For example:");
  await expectNothingSticksOut(page);
});

test("the examples from the end card are worth full marks", async ({ page }) => {
  const box = await startWriting(page);
  await box.fill("Sorry, no idea what happened here.");
  await press(page, "Send my answer");
  const examples = await page.locator(".answer-score li p:last-child q").allTextContents();
  expect(examples).toHaveLength(5);
  await press(page, "Try this night again");
  await expect(page.locator(".letter")).toHaveCount(3);
  await press(page, "Fix");
  await press(page, /One order, one payment/);
  await expect(cause(page)).toContainText("Stopped");
  await press(page, /Send the extra money back/);
  await press(page, "Answer the customers");
  await press(page, "Write my own");
  await expect(box).toHaveValue("");
  await box.fill(examples.join(" "));
  await press(page, "Send my answer");
  await expect(page.getByText("Answer: 10 out of 10")).toBeVisible();
});

test("giving the money back does not solve it while the cause is there", async ({ page }) => {
  await page.clock.install();
  await startShift(page);
  await press(page, "Fix");
  await press(page, /Send the extra money back/);
  await expect(damage(page)).toContainText("Everyone has their money back");
  await expect(cause(page)).toContainText("Still there");
  await expect(page.getByText("Not solved yet")).toBeVisible();
  await expect(page.getByRole("button", { name: "Answer", exact: true })).toBeDisabled();
  // The next customer is charged twice again, so somebody is missing money again.
  await hurryUntil(page, () =>
    expect(damage(page)).toContainText("1 person is missing money", { timeout: 50 }),
  );
});

test("the shift can be played with the keyboard alone", async ({ page }) => {
  await page.goto(GAME);
  /** Walks with Tab like a person would, and never touches the mouse. */
  const go = async (name: RegExp) => {
    for (let steps = 0; steps < 40; steps++) {
      await page.keyboard.press("Tab");
      const text = await page.evaluate(() => document.activeElement?.textContent ?? "");
      if (name.test(text)) return page.keyboard.press("Enter");
    }
    throw new Error(`Tab never reached ${name}`);
  };
  await go(/^Start the shift/);
  await expect(page.locator(".letter")).toHaveCount(3);
  await go(/^Look into it/);
  await go(/What happened/);
  await expect(page.locator(".receipt")).toBeVisible();
  await go(/^I know what to fix/);
  await expect(page.getByRole("heading", { name: "What do you do?" })).toBeFocused();
  await go(/^One order, one payment/);
  await expect(cause(page)).toContainText("Stopped");
  await go(/^Fix$/);
  await go(/^Send the extra money back/);
  await expect(damage(page)).toContainText("Everyone");
  await go(/^Answer the customers/);
  await go(/^Send this/);
  await expect(page.getByRole("heading", { name: /^Fixed in/ })).toBeFocused();
});

test("pausing stops the clock, and coming back starts a fresh shift", async ({ page }) => {
  await startShift(page);
  const time = page.locator(".shift-bar dd").first();
  await expect(time).toHaveText("0:02");
  await press(page, "Pause");
  const stopped = await time.textContent();
  await page.waitForTimeout(2500);
  await expect(time).toHaveText(stopped!);
  await press(page, "Continue");
  await expect(time).not.toHaveText(stopped!);

  await page.getByRole("link", { name: "Kadr" }).click();
  await expect(page).toHaveURL(/\/en$/);
  await page.goBack();
  await press(page, "Start the shift");
  await expect(page.locator(".letter:visible")).toHaveCount(3);
  await press(page, "Fix");
  await press(page, /One order, one payment/);
  await expect(cause(page)).toContainText("Stopped");
});

test("when the database cannot load, the player is told and can try again", async ({ page }) => {
  await page.route("**/pglite.data.gz", (route) => route.abort());
  await page.goto(GAME);
  await press(page, "Start the shift");
  await expect(page.getByRole("heading", { name: "The records did not open" })).toBeVisible();
  await page.unroute("**/pglite.data.gz");
  await press(page, "Try again");
  await expect(page.locator(".letter")).toHaveCount(3);
});

test("the Arabic address says the game is in English for now", async ({ page }) => {
  await page.goto("http://localhost:3011/ar/on-call");
  await expect(page.getByText("اللعبة بالإنجليزي بس دلوقتي")).toBeVisible();
  await page.getByRole("link", { name: "العبها بالإنجليزي" }).click();
  await expect(page.getByRole("button", { name: "Start the shift" })).toBeVisible();
});

test("no screen of the game sticks out sideways", async ({ page }) => {
  await page.goto(GAME);
  await expectNothingSticksOut(page);
  await press(page, "Start the shift");
  await expect(page.locator(".letter")).toHaveCount(3);
  await expectNothingSticksOut(page);
  await press(page, "Look into it");
  for (const question of [/ order\?/, / pay\?/, /What happened/, /Is it only/])
    await press(page, question);
  await expect(page.locator(".receipt")).toHaveCount(4);
  await expectNothingSticksOut(page);
  await press(page, "I know what to fix");
  await press(page, /One order, one payment/);
  await expect(cause(page)).toContainText("Stopped");
  await press(page, /Send the extra money back/);
  await expectNothingSticksOut(page);
  await press(page, "Answer the customers");
  await expectNothingSticksOut(page);
  await page.getByRole("button", { name: "Send this" }).first().click();
  await expectNothingSticksOut(page);
});

test("customers who wait too long give up, and the numbers still fit a small phone", async ({
  page,
}) => {
  await page.clock.install();
  await startShift(page);
  const left = page.locator(".shift-bar dd").nth(2);
  await hurryUntil(page, async () => expect(Number(await left.textContent())).toBeGreaterThan(3));
  await expect(page.locator(".letter[data-gone=true]").first()).toContainText("Gave up");
  await expectNothingSticksOut(page);
});

test("on a phone the answer to every press is on the screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 740 });
  await startShift(page);
  await press(page, "Look into it");
  await press(page, /Is it only/);
  await expect(page.locator(".receipt > p")).toBeInViewport({ ratio: 1 });
  await press(page, "I know what to fix");
  await expect(page.locator(".fixes li")).toHaveCount(5);
  for (const fix of await page.locator(".fixes button b").allTextContents()) {
    await press(page, new RegExp(`^${fix}`));
    await expect(page.locator(".fixes li", { hasText: fix }).locator(".arrival")).toBeInViewport({
      ratio: 1,
    });
  }
});
