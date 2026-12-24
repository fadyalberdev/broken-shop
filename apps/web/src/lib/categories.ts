export const CATEGORIES = ["cameras", "lenses", "film", "gear"] as const;
export type Category = (typeof CATEGORIES)[number];
