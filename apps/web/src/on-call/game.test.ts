import { describe, expect, it } from "vitest";

import { doubleCharge } from "./double-charge";
import { nightFrom, play, type Action } from "./game";

const night = nightFrom(doubleCharge, 4821);
const refund = (at: number, stillBroken = true): Action => ({
  at,
  do: "fix",
  id: "refund",
  stillBroken,
  owed: 0,
});
const rule = (at: number, owed: number): Action => ({
  at,
  do: "fix",
  id: "rule",
  stillBroken: false,
  owed,
});
const reply = (at: number): Action => ({ at, do: "reply", id: "clear" });

describe("the night", () => {
  it("is the same for the same seed and different for another", () => {
    expect(nightFrom(doubleCharge, 4821)).toEqual(night);
    expect(nightFrom(doubleCharge, 4822)).not.toEqual(night);
  });

  it("starts with three people waiting, whatever the seed", () => {
    for (let seed = 0; seed < 200; seed++) {
      expect(play(nightFrom(doubleCharge, seed), [], 0).waiting).toBe(3);
    }
  });

  it("numbers the orders in the order they were placed", () => {
    const times = night.sales.map(({ boughtAt }) => boughtAt);
    expect(times).toEqual([...times].sort((a, b) => a - b));
  });
});

describe("a game", () => {
  it("ends the same way for the same actions", () => {
    const actions = [refund(30), rule(60, 0), refund(70, false), reply(90)];
    expect(play(night, actions, 90)).toEqual(play(night, actions, 90));
  });

  it("does not count as solved when only the damage is repaired", () => {
    const game = play(night, [refund(5), reply(6)], 60);
    expect(game.solvedAt).toBeUndefined();
    expect(game.reply).toBeUndefined();
    expect(game.owed).toBeGreaterThan(0); // the next customers were charged twice again
  });

  it("does not count as solved when only the cause is stopped", () => {
    const game = play(night, [rule(5, 3), reply(6)], 60);
    expect(game.solvedAt).toBeUndefined();
    expect(game.customers).toHaveLength(3); // nobody new
    expect(game.owed).toBe(3);
  });

  it("is solved by doing both, in either order", () => {
    expect(play(night, [rule(5, 3), refund(8, false)], 20).solvedAt).toBe(8);
    expect(play(night, [refund(5), rule(8, 0)], 20).solvedAt).toBe(8);
  });

  it("stops at the reply", () => {
    const actions = [rule(5, 3), refund(8, false), reply(12)];
    expect(play(night, actions, 500)).toEqual(play(night, actions, 12));
  });

  it("loses the customers who wait too long, and what they ordered", () => {
    const game = play(night, [], 1000);
    expect(game.waiting).toBe(0);
    expect(game.left).toBe(doubleCharge.writers.length);
    expect(game.lostCents).toBe(game.customers.reduce((sum, { cents }) => sum + cents, 0));
  });

  it("can still be finished after everyone has left", () => {
    const actions = [rule(1000, 10), refund(1001, false), reply(1002)];
    expect(play(night, actions, 1002).reply).toBe("clear");
  });
});
