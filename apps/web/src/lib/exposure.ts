/** Each step to the right halves the light, exactly like the clicks on a real camera. */
export const APERTURES = ["f/2.8", "f/4", "f/5.6", "f/8", "f/11", "f/16"] as const;
export const SHUTTERS = ["1/30", "1/60", "1/125", "1/250", "1/500"] as const;

/** Exposure value of the first click of each control, for f/2.8 and 1/30. */
const WIDEST = 3;
const SLOWEST = 5;

/** How many stops too bright (+) or too dark (−) the photo is. Zero is just right. */
export function stopsOff(light: number, aperture: number, shutter: number): number {
  return light - (WIDEST + aperture) - (SLOWEST + shutter);
}

export type Verdict = "right" | "bitDark" | "tooDark" | "bitBright" | "tooBright";

export function verdictOf(stops: number): Verdict {
  if (stops === 0) return "right";
  if (stops < 0) return stops === -1 ? "bitDark" : "tooDark";
  return stops === 1 ? "bitBright" : "tooBright";
}
