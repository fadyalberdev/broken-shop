import { expect, test } from "vitest";

import { APERTURES, SHUTTERS, stopsOff, verdictOf } from "./exposure";

const settings = (aperture: (typeof APERTURES)[number], shutter: (typeof SHUTTERS)[number]) =>
  [APERTURES.indexOf(aperture), SHUTTERS.indexOf(shutter)] as const;

// The old rule for bright sun with 200 film: f/16 at about 1/200 of a second.
test("noon sun on 200 film needs f/16 at 1/250", () => {
  expect(stopsOff(16, ...settings("f/16", "1/250"))).toBe(0);
});

test("opening one click and speeding up one click cancel out", () => {
  expect(stopsOff(13, ...settings("f/8", "1/125"))).toBe(0);
  expect(stopsOff(13, ...settings("f/5.6", "1/250"))).toBe(0);
});

test.each([
  [0, "right"],
  [-1, "bitDark"],
  [-4, "tooDark"],
  [1, "bitBright"],
  [5, "tooBright"],
])("%i stops off is %s", (stops, verdict) => {
  expect(verdictOf(stops)).toBe(verdict);
});
