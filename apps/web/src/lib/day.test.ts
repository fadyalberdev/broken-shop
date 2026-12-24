import { expect, test } from "vitest";

import { coverOf, momentOf, sunAt, timeAt } from "./day";

test("the day starts at dawn and ends at night", () => {
  expect(timeAt(0)).toBe(0);
  expect(timeAt(1)).toBe(3);
  expect([sunAt(0), sunAt(1)]).toEqual([0, 1]);
});

test.each([0, 1, 2, 3])("at its own moment, light %i is chosen and fully visible", (time) => {
  const moment = momentOf(time);
  expect(timeAt(moment)).toBe(time);
  expect([0, 1, 2, 3].map((other) => coverOf(other, moment))).toEqual(
    [0, 1, 2, 3].map((other) => (other <= time ? 1 : 0)),
  );
});
