import { expect, test } from "vitest";

import { shots } from "@/lib/photos";

import { productPages } from "./products";

const slugs = Object.keys(shots);

test("every product with a photo has a page of its own", () => {
  expect(Object.keys(productPages).sort()).toEqual([...slugs].sort());
});

test.each(Object.entries(productPages))("%s goes well with other real products", (slug, page) => {
  expect(page!.goesWellWith).toHaveLength(3);
  expect(page!.goesWellWith).not.toContain(slug);
  for (const other of page!.goesWellWith) expect(slugs).toContain(other);
});

/** Walks everything written on a page and hands over each Arabic text. */
function arabicTexts(value: unknown): string[] {
  if (Array.isArray(value)) return value.flatMap(arabicTexts);
  if (!value || typeof value !== "object") return [];
  if ("ar" in value) return [value.ar].flat() as string[];
  return Object.values(value).flatMap(arabicTexts);
}

test.each(Object.entries(productPages))("%s is fully written in Arabic", (_, page) => {
  const texts = arabicTexts(page);
  expect(texts.length).toBeGreaterThan(10);
  for (const text of texts) {
    expect(text).toMatch(/[\u0600-\u06ff]/);
    expect(text.replace(/f\//g, "")).not.toMatch(/[a-z]/i);
    // Without the invisible marks a browser shows 4×5 as 5×4.
    expect(text.replace(/\u2066[^\u2069]*\u2069/g, "")).not.toMatch(/\d[×/]\d/);
  }
});
