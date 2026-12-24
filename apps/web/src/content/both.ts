import type { Language } from "@/lib/languages";

/** The same thing said in both languages, side by side. Leaving one out is a type error. */
export type Both<T = string> = Record<Language, T>;

/** Keeps signs like f/2.8 and 4×5 in left-to-right order inside Arabic text. */
export const ltr = (text: string) => `\u2066${text}\u2069`;
