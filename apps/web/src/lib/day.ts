import { between, clamp } from "./scroll";

/** The first fifth of the scene goes through the lens. The rest is one day, in four equal parts. */
export const DAY_STARTS = 0.2;
const TIMES = 4;
const LENGTH = (1 - DAY_STARTS) / TIMES;
/** How long one light takes to turn into the next. */
const FADE = 0.05;

/** The moment in the scroll when a time of day is fully there. */
export const momentOf = (time: number) => DAY_STARTS + LENGTH * (time + 0.5);

export const timeAt = (progress: number) =>
  Math.min(TIMES - 1, Math.floor(clamp((progress - DAY_STARTS) / (1 - DAY_STARTS)) * TIMES));

/** How strongly a photo covers the ones before it. */
export function coverOf(time: number, progress: number) {
  if (time === 0) return 1;
  const change = DAY_STARTS + LENGTH * time;
  return between(progress, change - FADE / 2, change + FADE / 2);
}

/** The sun's way over the sky: 0 at dawn, 1 at night. It rests while a light is being read. */
export const sunAt = (progress: number) => between(progress, momentOf(0), momentOf(TIMES - 1));
