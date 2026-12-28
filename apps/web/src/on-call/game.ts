import { formatPrice } from "@/lib/money";

import { diceFrom } from "./dice";
import type { Incident } from "./incident";

const WAITING_AT_THE_START = 3;

export type Sale = {
  order: number;
  name: string;
  product: string;
  cents: number;
  /** Seconds from the start of the game. Before the start is below zero. */
  boughtAt: number;
  /** Only customers who press "Pay" twice have a letter to write. */
  letter?: string;
  /** How long they wait for an answer, in seconds. */
  patience: number;
};

export type Night = { seed: number; sales: Sale[]; fixes: string[]; replies: string[] };

/** Everything that luck decides, decided before the game starts. */
export function nightFrom(incident: Incident, seed: number): Night {
  const dice = diceFrom(seed);
  const writers = dice.shuffled(incident.writers);
  let next = 0;
  const people = [
    ...incident.quiet.map((name) => ({
      name,
      letter: undefined,
      boughtAt: -dice.between(60, 3000),
    })),
    ...writers.map(({ name, letter }, index) => {
      if (index >= WAITING_AT_THE_START) next += dice.between(16, 26);
      const early = index < WAITING_AT_THE_START;
      return { name, letter, boughtAt: early ? -dice.between(60, 1500) : next };
    }),
  ].sort((a, b) => a.boughtAt - b.boughtAt);
  return {
    seed,
    sales: people.map(({ name, letter, boughtAt }, index) => {
      const { name: product, cents } = dice.oneOf(incident.products);
      return {
        order: 1041 + index,
        name,
        product,
        cents,
        boughtAt,
        letter: letter?.(product, formatPrice(cents, "en")),
        patience: dice.between(110, 190),
      };
    }),
    fixes: dice.shuffled(incident.fixes.map(({ id }) => id)),
    replies: dice.shuffled(incident.replies.map(({ id }) => id)),
  };
}

/** What the player did, and when. What a fix achieved is measured in the database, not guessed. */
export type Action = { at: number } & (
  | { do: "check"; id: string }
  | { do: "fix"; id: string; stillBroken: boolean; owed: number }
  | { do: "reply"; text: string }
);

export type Customer = Sale & {
  letter: string;
  wroteAt: number;
  refunded: boolean;
  leftAt?: number;
};

export type Moment = { at: number } & (
  | { what: "wrote" | "left"; name: string }
  | { what: "check"; id: string }
  | { what: "fix"; id: string; stopped: boolean; repaired: number }
  | { what: "solved" | "reply" }
);

export type Game = {
  now: number;
  customers: Customer[];
  waiting: number;
  left: number;
  lostCents: number;
  /** Customers who still have to get their money back. */
  owed: number;
  stopped: boolean;
  solvedAt?: number;
  /** The words that went to the customers. */
  reply?: string;
  moments: Moment[];
};

/**
 * Plays the whole night again from the beginning, up to now. There is no other memory of the game,
 * so the same night and the same actions can only end in the same way.
 */
export function play(night: Night, actions: Action[], now: number): Game {
  const customers: Customer[] = [];
  const moments: Moment[] = [];
  let stopped = false;
  let solvedAt: number | undefined;
  let reply: string | undefined;
  let second = 0;

  const owed = () => customers.filter(({ refunded }) => !refunded).length;

  for (; second <= now && reply === undefined; second++) {
    for (const sale of night.sales) {
      const wroteAt = Math.max(0, sale.boughtAt);
      // Once the cause is gone, pressing twice costs nothing and there is nothing to write about.
      if (!sale.letter || wroteAt !== second || stopped) continue;
      customers.push({ ...sale, letter: sale.letter, wroteAt, refunded: false });
      moments.push({ at: second, what: "wrote", name: sale.name });
    }
    for (const customer of customers) {
      if (customer.wroteAt + customer.patience !== second) continue;
      customer.leftAt = second;
      moments.push({ at: second, what: "left", name: customer.name });
    }
    for (const action of actions) {
      if (action.at !== second || reply !== undefined) continue;
      if (action.do === "check") {
        moments.push({ at: second, what: "check", id: action.id });
      } else if (action.do === "fix") {
        const before = owed();
        stopped = !action.stillBroken;
        if (action.owed === 0) for (const customer of customers) customer.refunded = true;
        const repaired = before - owed();
        moments.push({ at: second, what: "fix", id: action.id, stopped, repaired });
        if (stopped && owed() === 0 && solvedAt === undefined) {
          solvedAt = second;
          moments.push({ at: second, what: "solved" });
        }
      } else if (solvedAt !== undefined) {
        reply = action.text;
        moments.push({ at: second, what: "reply" });
      }
    }
  }

  const gone = customers.filter(({ leftAt }) => leftAt !== undefined);
  return {
    now: reply !== undefined ? second - 1 : now,
    customers,
    waiting: customers.length - gone.length,
    left: gone.length,
    lostCents: gone.reduce((sum, { cents }) => sum + cents, 0),
    owed: owed(),
    stopped,
    solvedAt,
    reply,
    moments,
  };
}
