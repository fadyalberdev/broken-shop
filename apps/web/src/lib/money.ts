import type { Language } from "./languages";

/** Prices travel as whole cents. This is the only place that turns them into text. */
export function formatPrice(cents: number, language: Language): string {
  const amount = new Intl.NumberFormat(language === "ar" ? "ar-EG-u-nu-latn" : "en-US", {
    minimumFractionDigits: 2,
    trailingZeroDisplay: "stripIfInteger", // $289, but $315.50
  }).format(cents / 100);
  return language === "ar" ? `${amount}\u00a0دولار` : `$${amount}`; // The no-break space keeps both on one line.
}
