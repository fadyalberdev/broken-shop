import { expect, type Page } from "@playwright/test";

/**
 * Nothing may stick out on any screen. The site cuts off what does, for sheets of paper that tilt
 * as they scroll in, so a real mistake would be hidden too. Here the cutting is switched off first.
 */
export async function expectNothingSticksOut(page: Page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addStyleTag({ content: "html, body { overflow-x: visible !important }" });
  for (const width of [320, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    const extra = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(extra, `${page.url()} at ${width}px`).toBe(0);
  }
}
