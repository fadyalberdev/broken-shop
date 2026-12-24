import { expect, test } from "vitest";

import { shots } from "./photos";

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const value = parseInt(hex.slice(at, at + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

test.each(Object.entries(shots))("text on the paper of %s is easy to read", (_, shot) => {
  for (const { paper, ink } of [shot!, shot!.page ?? shot!]) {
    const [dark, light] = [luminance(paper), luminance(ink)].sort((a, b) => a - b);
    expect((light + 0.05) / (dark + 0.05)).toBeGreaterThanOrEqual(4.5);
  }
});
