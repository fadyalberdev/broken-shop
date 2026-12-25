import { PGlite } from "@electric-sql/pglite";

import { doubleCharge } from "./double-charge";
import { Records } from "./records";

export type Question = {
  [Name in "open" | "sell" | "look" | "fix"]: {
    name: Name;
    values: Parameters<Records[Name]>;
  };
}["open" | "sell" | "look" | "fix"];

export type Answer = { id: number } & ({ result: unknown } | { error: string });

/** The packed files are a third of the size. See scripts/pack-database.mjs. */
async function start() {
  const packed = await fetch("/on-call/pglite.data.gz");
  if (!packed.ok || !packed.body) throw new Error(`database files: ${packed.status}`);
  const unpacked = packed.body.pipeThrough(new DecompressionStream("gzip"));
  const db = await PGlite.create({ fsBundle: await new Response(unpacked).blob() });
  return new Records(db, doubleCharge);
}

const starting = start();

// One question at a time, in the order they were asked.
let last: Promise<unknown> = starting;

self.onmessage = ({ data: { id, name, values } }: MessageEvent<Question & { id: number }>) => {
  last = last
    .catch(() => {})
    .then(async () => {
      const records = await starting;
      const ask = records[name] as (...all: unknown[]) => Promise<unknown>;
      return ask.apply(records, values);
    })
    .then(
      (result) => self.postMessage({ id, result } satisfies Answer),
      (error) => self.postMessage({ id, error: String(error) } satisfies Answer),
    );
};
