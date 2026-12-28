/**
 * Wordings are lists of plain phrases, all in small letters and without punctuation. "…" stands for
 * up to six words, but never for a "not", so "charged … twice" also finds "charged your card for this order twice".
 */
type Wordings = {
  ways: string[];
  /** The phrase does not count when the same part of the sentence also says one of these. */
  unless?: string[];
};

/** Something the reply must say. */
export type Fact = Wordings & {
  id: string;
  worth: number;
  title: string;
  /** Why the customer needs it. */
  why: string;
  example: string;
};

/** Something the reply must not say. */
export type Claim = Wordings & { id: string; title: string; why: string };

export type AnswerRules = { facts: Fact[]; claims: Claim[] };

/** One line of the result. `quote` is the part of the player's own text that decided it. */
export type Point = {
  id: string;
  title: string;
  points: number;
  worth: number;
  quote?: string;
  why: string;
  example?: string;
};

export type Score = { score: number; outOf: number; facts: Point[]; mistakes: Point[] };

const WRONG_CLAIM_COSTS = 4;

/** Words that are worth reading correctly even when they are typed in a hurry. */
const SPELLING = [
  "charge",
  "charged",
  "twice",
  "refund",
  "refunded",
  "mistake",
  "payment",
  "fixed",
];

/** One letter too many, one too few, or two neighbours swapped. Another letter is another word. */
function isTypo(word: string, meant: string) {
  if (word.length === meant.length) {
    const at = [...word].findIndex((letter, index) => letter !== meant[index]);
    const swapped = word.slice(0, at) + word[at + 1] + word[at] + word.slice(at + 2);
    return at >= 0 && swapped === meant;
  }
  const [short, long] = word.length < meant.length ? [word, meant] : [meant, word];
  if (long.length - short.length !== 1) return false;
  return [...long].some((_, index) => long.slice(0, index) + long.slice(index + 1) === short);
}

const spelled = (word: string) =>
  word.length < 5 || SPELLING.includes(word)
    ? word
    : (SPELLING.find((meant) => isTypo(word, meant)) ?? word);

/** "We’ve charged you 2 times!" becomes "weve charged you twice". */
function plain(text: string) {
  return text
    .toLowerCase()
    .replace(/['’‘`]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .split(" ")
    .map(spelled)
    .join(" ")
    .replace(/\b(two times|2 times|2x|x2|2 x)\b/g, "twice")
    .replace(
      /\b(dont worry|no worries|not only|no doubt|(never|not|didnt) (meant|mean) to)\b/g,
      "",
    );
}

/** The parts of the text, each read alone. A question tells the customer nothing, so it is left out. */
function partsOf(text: string) {
  return text
    .split(/(?<=[.!?…])\s+|\n+/)
    .filter((sentence) => !/\?\W*$/.test(sentence))
    .flatMap((sentence) => sentence.split(/[,;:()]\s+|\s[-–—]+\s/))
    .map((part) => ({ quote: part.trim().replace(/[.,;:]+$/, ""), plain: plain(part) }));
}

const NEW_THOUGHT = /\b(and|but|so|because|which|while|although)\b/;
const NO =
  "(?:not|never|no|cannot|cant|dont|doesnt|didnt|isnt|arent|wasnt|werent|wont|havent|hasnt|wouldnt|couldnt|unable)\\b";
const TURNS_AROUND = new RegExp(`\\b${NO}`);
const UNSURE = /\b(if|whether|unless|may have|might have|maybe|perhaps)\b/;

/** "We did not charge you twice" and "if we charged you twice" do not say that we charged them. */
function isMeant(before: string) {
  const thought = before.split(NEW_THOUGHT).at(-1)!;
  const near = thought.trim().split(" ").slice(-4).join(" ");
  return !TURNS_AROUND.test(near) && !UNSURE.test(thought);
}

const finder = (ways: string[]) =>
  new RegExp(`\\b(?:${ways.join("|").replaceAll("… ", `(?:(?!${NO})\\S+ ){0,6}?`)})\\b`, "g");

function quoteFor({ ways, unless }: Wordings, parts: ReturnType<typeof partsOf>) {
  const says = finder(ways);
  const spoils = unless && finder(unless);
  return parts.find(
    ({ plain: text }) =>
      !(spoils && text.search(spoils) >= 0) &&
      [...text.matchAll(says)].some(({ index }) => isMeant(text.slice(0, index))),
  )?.quote;
}

/** Only looks for phrases, so the same text always gets the same score and every point has a reason. */
export function scoreReply(rules: AnswerRules, text: string): Score {
  const parts = partsOf(text);
  const facts = rules.facts.map(({ id, title, worth, why, example, ...wordings }) => {
    const quote = quoteFor(wordings, parts);
    return { id, title, worth, why, example, quote, points: quote === undefined ? 0 : worth };
  });
  const mistakes = rules.claims.flatMap(({ id, title, why, ...wordings }) => {
    const quote = quoteFor(wordings, parts);
    const points = -WRONG_CLAIM_COSTS;
    return quote === undefined ? [] : [{ id, title, why, quote, points, worth: 0 }];
  });
  const sum = [...facts, ...mistakes].reduce((total, { points }) => total + points, 0);
  return {
    score: Math.max(0, sum),
    outOf: facts.reduce((total, { worth }) => total + worth, 0),
    facts,
    mistakes,
  };
}
