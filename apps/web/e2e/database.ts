import { Client } from "pg";

import { DATABASE_URL } from "../playwright.config";

export async function runSql(query: string, values: unknown[] = []) {
  const db = new Client({ connectionString: DATABASE_URL });
  await db.connect();
  const { rows } = await db.query(query, values);
  await db.end();
  return rows;
}
