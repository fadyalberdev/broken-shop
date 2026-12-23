import { connection } from "next/server";

export type Product = {
  slug: string;
  name: string;
  description: string;
  price_cents: number;
};

/** The free server needs about a minute to wake up, so wait a little longer than that. */
const WAKE_UP_MS = 75_000;

export async function getProduct(slug: string): Promise<Product> {
  await connection(); // Everything below runs when someone visits, never during the build.

  const base = process.env.SHOP_API_URL;
  if (!base) throw new Error("SHOP_API_URL is not set");

  const response = await fetch(`${base}/shop/products/${encodeURIComponent(slug)}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(WAKE_UP_MS),
  });
  if (!response.ok) throw new Error(`Shop API answered ${response.status}`);
  return response.json();
}
