import type { Language } from "./languages";

/**
 * Prices travel as whole cents. This is the only place that turns them into text.
 * A minus sign has no direction of its own: in Arabic it would jump to the other side of the
 * number, so \u2066 and \u2069 hold the two together.
 */
export function formatPrice(cents: number, language: Language): string {
  const amount = new Intl.NumberFormat(language === "ar" ? "ar-EG-u-nu-latn" : "en-US", {
    minimumFractionDigits: 2,
    trailingZeroDisplay: "stripIfInteger", // $289, but $315.50
  }).format(Math.abs(cents) / 100);
  if (cents < 0) return language === "ar" ? `\u2066−${amount}\u2069\u00a0دولار` : `−$${amount}`;
  return language === "ar" ? `${amount}\u00a0دولار` : `$${amount}`; // The no-break space keeps both on one line.
}
