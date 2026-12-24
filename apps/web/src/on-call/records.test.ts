import { PGlite } from "@electric-sql/pglite";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { doubleCharge } from "./double-charge";
import { nightFrom, play, type Action } from "./game";
import { Records } from "./records";

const SEED = 4821;
const night = nightFrom(doubleCharge, SEED);
const first = night.sales.find(({ letter }) => letter)!;
const next = night.sales.filter(({ boughtAt }) => boughtAt > 0);

let db: PGlite;
let records: Records;
beforeAll(async () => {
  db = await PGlite.create();
  records = new Records(db, doubleCharge);
}, 60_000);
beforeEach(() => records.open(SEED));

describe("the records at the start", () => {
  it("are broken, and three people are owed money", async () => {
    expect(await records.measure()).toEqual({ stillBroken: true, owed: 3 });
  });

  it("answer every check", async () => {
    const marked = async (id: string) => {
      const { lines, finding } = await records.look(id, first.order, first.name);
      expect(finding).not.toMatch(/undefined|null/);
      expect(JSON.stringify(lines)).not.toMatch(/undefined|null|NaN/);
      return [lines.length, lines.filter((line) => line.marked).length];
    };
    expect(await marked("order")).toEqual([1, 0]);
    expect(await marked("payments")).toEqual([2, 1]);
    expect(await marked("log")).toEqual([4, 1]);
    expect(await marked("others")).toEqual([9, 3]);
  });

  it("are not changed by the test purchase", async () => {
    await records.measure();
    expect((await db.query("SELECT 1 FROM orders")).rows).toHaveLength(9);
  });
});

describe("the fixes", () => {
  it.each([
    ["refund", { stillBroken: true, owed: 0 }],
    ["rule", { stillBroken: false, owed: 3 }],
    ["lock", { stillBroken: true, owed: 3 }],
    ["note", { stillBroken: true, owed: 3 }],
    ["restart", { stillBroken: true, owed: 3 }],
  ])("%s alone does not solve it", async (id, outcome) => {
    expect(await records.fix(id, 10)).toEqual(outcome);
  });

  it("can be tried twice", async () => {
    for (const { id } of doubleCharge.fixes) await records.fix(id, 10);
    for (const { id } of doubleCharge.fixes) await records.fix(id, 20);
    expect(await records.measure()).toEqual({ stillBroken: false, owed: 0 });
  });

  it("send back one payment, never both", async () => {
    await records.fix("refund", 10);
    const { rows } = await db.query("SELECT order_id FROM payments WHERE refunded_at IS NULL");
    expect(rows).toHaveLength(9);
  });

  it("a refund does not help the next customer, and the rule does", async () => {
    await records.fix("refund", 1);
    await records.sell(next[0].order);
    expect((await records.measure()).owed).toBe(1);
    await records.fix("rule", 50);
    await records.sell(next[1].order);
    expect((await records.measure()).owed).toBe(1);
  });
});

it("the game and the records agree at every step of the night", async () => {
  const wanted = [
    { at: 20, id: "refund" },
    { at: 50, id: "lock" },
    { at: 70, id: "rule" },
    { at: 90, id: "refund" },
  ];
  const actions: Action[] = [];
  for (let now = 1; now <= 120; now++) {
    for (const sale of next) if (sale.boughtAt === now) await records.sell(sale.order);
    for (const { at, id } of wanted) {
      if (at === now) actions.push({ at, do: "fix", id, ...(await records.fix(id, at)) });
    }
    const { owed, stopped } = play(night, actions, now);
    if (now % 5 === 0) expect(await records.measure()).toEqual({ owed, stillBroken: !stopped });
  }
  expect(play(night, actions, 120).solvedAt).toBe(90);
});
