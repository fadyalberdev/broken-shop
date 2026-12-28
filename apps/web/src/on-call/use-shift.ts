import { useEffect, useEffectEvent, useMemo, useReducer, useRef, useState } from "react";

import { nightFrom, play, type Action, type Night } from "./game";
import type { Finding, Incident } from "./incident";
import { startRecords } from "./records-client";

type Shift = {
  phase: "intro" | "loading" | "playing" | "failed";
  night: Night | null;
  now: number;
  actions: Action[];
  paused: boolean;
  findings: Record<string, Finding>;
};

type Change =
  | { type: "load" | "fail" | "leave" | "tick" | "pause" | "resume" }
  | { type: "start"; night: Night }
  | { type: "found"; id: string; finding: Finding }
  | { type: "act"; action: Action };

const BEFORE: Shift = {
  phase: "intro",
  night: null,
  now: 0,
  actions: [],
  paused: false,
  findings: {},
};

function change(shift: Shift, what: Change): Shift {
  switch (what.type) {
    case "load":
      return { ...BEFORE, phase: "loading" };
    case "fail":
      return { ...BEFORE, phase: "failed" };
    case "leave":
      return BEFORE;
    case "start":
      return { ...BEFORE, phase: "playing", night: what.night };
    case "tick":
      return { ...shift, now: shift.now + 1 };
    case "pause":
      return { ...shift, paused: true };
    case "resume":
      return { ...shift, paused: false };
    case "found":
      return { ...shift, findings: { ...shift.findings, [what.id]: what.finding } };
    case "act": // doing something ends a pause, so nobody can win while the clock stands still
      return { ...shift, paused: false, actions: [...shift.actions, what.action] };
  }
}

/** One shift: the clock, the player's actions and the records of the shop. */
export function useShift(incident: Incident) {
  const [shift, send] = useReducer(change, BEFORE);
  const [busy, setBusy] = useState(false);
  const records = useRef<ReturnType<typeof startRecords>>(null);
  const asking = useRef(false);
  const { night, now, actions, phase, paused } = shift;
  const game = useMemo(() => night && play(night, actions, now), [night, actions, now]);

  // The database starts loading while the visitor reads the first screen. Next.js also runs the
  // clean-up when the page is only hidden, so coming back begins again with a fresh database.
  useEffect(() => {
    records.current = startRecords();
    return () => {
      records.current?.close();
      records.current = null;
      asking.current = false;
      setBusy(false);
      send({ type: "leave" });
    };
  }, []);

  /** The clock stands still while the records are read, so both always tell the same story. */
  async function ask<T>(question: (from: NonNullable<typeof records.current>) => Promise<T>) {
    const from = records.current;
    if (!from || asking.current) return undefined;
    asking.current = true;
    setBusy(true);
    try {
      const answer = await question(from);
      return records.current === from ? answer : undefined; // the player may have left
    } catch {
      if (records.current === from) {
        from.close();
        records.current = null; // trying again starts a new one, with a new download
        send({ type: "fail" });
      }
      return undefined;
    } finally {
      if (records.current === from || records.current === null) {
        asking.current = false;
        setBusy(false);
      }
    }
  }

  const tick = useEffectEvent(async () => {
    if (!night || asking.current || document.hidden) return;
    const sales = night.sales.filter(({ boughtAt }) => boughtAt === now + 1);
    if (sales.length) {
      const sold = await ask(async (from) => {
        for (const { order } of sales) await from.sell(order);
        return true;
      });
      if (!sold) return;
    }
    send({ type: "tick" });
  });

  const running = phase === "playing" && !paused && game?.reply === undefined;
  useEffect(() => {
    if (!running) return;
    const clock = setInterval(() => tick(), 1000);
    return () => clearInterval(clock);
  }, [running]);

  return {
    ...shift,
    game,
    busy,
    async start(seed: number) {
      if (asking.current) return;
      records.current ??= startRecords();
      send({ type: "load" });
      const ready = await ask(async (from) => {
        await from.open(seed);
        return true;
      });
      if (ready) send({ type: "start", night: nightFrom(incident, seed) });
    },
    async check(id: string, order: number, name: string) {
      const finding = await ask((from) => from.look(id, order, name));
      if (!finding) return;
      send({ type: "found", id, finding });
      send({ type: "act", action: { at: now, do: "check", id } });
    },
    async fix(id: string) {
      const outcome = await ask((from) => from.fix(id, now));
      if (outcome) send({ type: "act", action: { at: now, do: "fix", id, ...outcome } });
    },
    reply: (text: string) => send({ type: "act", action: { at: now, do: "reply", text } }),
    pause: () => send({ type: "pause" }),
    togglePause: () => send({ type: paused ? "resume" : "pause" }),
  };
}
