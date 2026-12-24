import { expect, test } from "vitest";

import { formatPrice } from "./money";

test.each([
  [28900, "$289", "289\u00a0دولار"],
  [31550, "$315.50", "315.50\u00a0دولار"],
  [5, "$0.05", "0.05\u00a0دولار"],
  [-2890, "−$28.90", "\u2066−28.90\u2069\u00a0دولار"],
  [123456789, "$1,234,567.89", "1,234,567.89\u00a0دولار"],
])("%i cents is shown as %s and %s", (cents, en, ar) => {
  expect(formatPrice(cents, "en")).toBe(en);
  expect(formatPrice(cents, "ar")).toBe(ar);
});
