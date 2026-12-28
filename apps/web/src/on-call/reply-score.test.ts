import { describe, expect, it } from "vitest";

import { doubleCharge } from "./double-charge";
import { doubleChargeAnswer as rules } from "./double-charge.answer";
import { samples } from "./double-charge.samples";
import { scoreReply } from "./reply-score";

const score = (text: string) => scoreReply(rules, text);
const got = (text: string) =>
  score(text)
    .facts.filter(({ points }) => points > 0)
    .map(({ id }) => id);
const wrong = (text: string) => score(text).mistakes.map(({ id }) => id);

describe("the sample replies", () => {
  it.each(Object.entries(samples))("%s", (_, sample) => {
    expect({
      got: got(sample.says),
      wrong: wrong(sample.says),
      score: score(sample.says).score,
    }).toEqual({ got: sample.got, wrong: sample.wrong ?? [], score: sample.score });
  });

  it("pays a simple correct reply more than any polite one that is wrong or empty", () => {
    const simple = score(samples["simple and correct"].says).score;
    for (const [name, { says }] of Object.entries(samples))
      if (name.startsWith("polite")) expect(score(says).score).toBeLessThan(simple);
  });
});

describe("the rules", () => {
  it("give 10 points in total", () => expect(score("").outOf).toBe(10));

  it.each(rules.facts.map(({ id, example }) => [id, example]))(
    "accept their own example for %s",
    (id, example) => expect(got(example)).toContain(id),
  );

  it("reach full marks with the examples together", () => {
    const text = rules.facts.map(({ example }) => example).join(" ");
    expect(score(text)).toMatchObject({ score: 10, mistakes: [] });
  });

  it("quote the player's own words", () => {
    const what = score("Hello! We’ve charged you 2 times, sorry.").facts[0];
    expect(what).toMatchObject({ points: 2, quote: "We’ve charged you 2 times" });
  });

  it("score the three ready answers so that only one is good", () => {
    const scores = Object.fromEntries(
      doubleCharge.replies.map(({ id, text }) => [id, score(text).score]),
    );
    expect(scores).toEqual({ clear: 10, polite: 0, promise: 0 });
  });

  it("read a very long text quickly", () => {
    const start = performance.now();
    score("we will send the money for this one back and ".repeat(50));
    expect(performance.now() - start).toBeLessThan(200);
  });
});
