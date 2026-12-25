import type { PGlite } from "@electric-sql/pglite";

import { nightFrom, type Night } from "./game";
import type { Finding, Incident } from "./incident";

/** What the shop's records say after a fix. */
export type Outcome = { stillBroken: boolean; owed: number };

/** The records of the shop: a real Postgres database that only this player has. */
export class Records {
  #night!: Night;

  constructor(
    private readonly db: PGlite,
    private readonly incident: Incident,
  ) {}

  /** Throws the last night away and starts another one. */
  async open(seed: number) {
    this.#night = nightFrom(this.incident, seed);
    await this.db.exec("DROP SCHEMA public CASCADE; CREATE SCHEMA public;");
    await this.db.exec(this.incident.setup);
    for (const { order, boughtAt } of this.#night.sales) if (boughtAt < 0) await this.sell(order);
  }

  async sell(order: number) {
    const sale = this.#night.sales.find((one) => one.order === order)!;
    await this.#setClock(sale.boughtAt);
    await this.db.query("SELECT sell($1, $2, $3, $4, $5)", [
      order,
      sale.name,
      sale.product,
      sale.cents,
      !!sale.letter,
    ]);
  }

  async look(id: string, order: number, name: string): Promise<Finding> {
    const check = this.incident.checks.find((one) => one.id === id)!;
    const { rows } = await this.db.query<Record<string, string | number>>(check.sql, [order]);
    return { lines: check.lines(rows), finding: check.finding(rows, name) };
  }

  async fix(id: string, at: number): Promise<Outcome> {
    await this.#setClock(at);
    await this.db.exec(this.incident.fixes.find((one) => one.id === id)!.sql);
    return this.measure();
  }

  /** Lets the same thing happen again and looks at what the shop does. Leaves no trace. */
  async measure(): Promise<Outcome> {
    const owed = await this.db.query<{ owed: number }>("SELECT people_owed() AS owed");
    let stillBroken = true;
    await this.db.transaction(async (test) => {
      const { rows } = await test.query<{ broken: boolean }>("SELECT still_broken() AS broken");
      stillBroken = rows[0].broken;
      await test.rollback();
    });
    return { stillBroken, owed: owed.rows[0].owed };
  }

  #setClock(at: number) {
    return this.db.query(
      "UPDATE clock SET now = timestamp '2026-03-14 21:00' + $1 * interval '1 second'",
      [at],
    );
  }
}
