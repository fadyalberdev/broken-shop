/** Mistakes planted on purpose. The API keeps the same list. */
export const BUGS = ["double_charge", "repeated_coupon", "broken_arabic"] as const;
export type Bug = (typeof BUGS)[number];
