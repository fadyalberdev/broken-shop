import type { Language } from "./languages";

/** Prices travel as whole cents. This is the only place that turns them into text. */
export function formatPrice(cents: number, language: Language): string {
  const dollars = cents / 100;
  if (language === "en") {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(dollars);
  }
  const amount = new Intl.NumberFormat("ar-EG-u-nu-latn", { minimumFractionDigits: 2 });
  return `${amount.format(dollars)}\u00a0دولار`; // The no-break space keeps both on one line.
}
