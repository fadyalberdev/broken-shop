import type { Game } from "./game";
import type { AnswerRules } from "./reply-score";

export type Product = { name: string; cents: number };

/** One line of a check's answer. A marked line is the one worth looking at. */
export type Line = { text: string; note: string; marked?: boolean };

/** The answer to a check: what the records say, and what that means. */
export type Finding = { lines: Line[]; finding: string };

type Row = Record<string, string | number>;

export type Check = {
  id: string;
  question: (name: string) => string;
  /** Asked with one value: the number of the order of the first customer who wrote in. */
  sql: string;
  lines: (rows: Row[]) => Line[];
  finding: (rows: Row[], name: string) => string;
};

/** What a fix really does is decided by its SQL. The words never say whether it worked. */
export type Fix = { id: string; name: string; what: string; sql: string; after: string };

export type Reply = { id: string; text: string };

/**
 * Everything that makes one incident different from another. The game itself knows none of it.
 *
 * `setup` is SQL that must create a `clock` table and three functions:
 * - `sell(id, name, product, cents, twice)`: somebody buys something, perhaps in the unlucky way
 * - `still_broken()`: does it all again and says whether it goes wrong
 * - `people_owed()`: how many customers still have damage
 */
export type Incident = {
  title: string;
  story: string;
  products: Product[];
  writers: { name: string; letter: (product: string, price: string) => string }[];
  /** Customers who have no problem. */
  quiet: string[];
  setup: string;
  readingHint: string;
  checks: Check[];
  fixes: Fix[];
  broken: string;
  stopped: string;
  /** Ready answers for a player who does not want to write. They are scored like any other. */
  replies: Reply[];
  answer: AnswerRules;
  /** What the player could have done better, for the end card. */
  missed: (game: Game) => string[];
};
