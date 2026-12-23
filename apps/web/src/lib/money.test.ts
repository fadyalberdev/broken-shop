import { expect, test } from "vitest";

import { formatPrice } from "./money";

test.each([
  [28900, "$999.00"],
  [5, "$0.05"],
  [123456789, "$1,234,567.89"],
])("%i cents is shown as %s", (cents, text) => {
  expect(formatPrice(cents)).toBe(text);
});
