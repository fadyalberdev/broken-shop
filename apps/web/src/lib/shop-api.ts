import { connection } from "next/server";
import { cache } from "react";

import type { Category } from "./categories";
import type { Language } from "./languages";
import { currentSandbox } from "./sandbox";

type ApiProduct = {
  slug: string;
  category: Category;
  name_en: string;
  name_ar: string;
  description_en: string;
  description_ar: string;
  price_cents: number;
  sold_out: boolean;
};

export type Product = Pick<ApiProduct, "slug" | "category"> & {
  name: string;
  description: string;
  priceCents: number;
  soldOut: boolean;
};

/** A sleeping server and database need a few seconds to wake up. Past this, something is wrong. */
const WAKE_UP_MS = 30_000;

type Request = { method?: string; body?: unknown; sandbox?: string };

/** One request to the shop API, whatever it answers. `sandbox` says whose bag it is about. */
export async function callShop(
  path: string,
  { method, body, sandbox }: Request = {},
): Promise<Response> {
  await connection(); // Everything below runs when someone visits, never during the build.

  const base = process.env.SHOP_API_URL;
  if (!base) throw new Error("SHOP_API_URL is not set");

  return fetch(`${base}/shop${path}`, {
    method,
    headers: {
      ...(sandbox && { "X-Sandbox-Id": sandbox }),
      ...(body !== undefined && { "Content-Type": "application/json" }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(WAKE_UP_MS),
  });
}

async function ask(path: string, sandbox?: string): Promise<Response> {
  const response = await callShop(path, { sandbox });
  if (!response.ok && response.status !== 404) {
    throw new Error(`Shop API answered ${response.status}`);
  }
  return response;
}

function inLanguage(product: ApiProduct, language: Language): Product {
  return {
    slug: product.slug,
    category: product.category,
    name: product[`name_${language}`],
    description: product[`description_${language}`],
    priceCents: product.price_cents,
    soldOut: product.sold_out,
  };
}

/** Several parts of a page need the same answer. `cache` asks the API once per visit. */
export const getProducts = cache(async (language: Language): Promise<Product[]> => {
  const response = await ask("/products");
  if (!response.ok) throw new Error("Shop API has no product list");
  const products: ApiProduct[] = await response.json();
  return products.map((product) => inLanguage(product, language));
});

export const getProduct = cache(
  async (slug: string, language: Language): Promise<Product | null> => {
    const response = await ask(`/products/${encodeURIComponent(slug)}`);
    return response.ok ? inLanguage(await response.json(), language) : null;
  },
);

type ApiBag = {
  items: { product: ApiProduct; quantity: number; line_cents: number }[];
  count: number;
  subtotal_cents: number;
  coupon: { code: string; percent_off: number } | null;
  discount_cents: number;
  total_cents: number;
};

export type BagLine = { product: Product; quantity: number; lineCents: number };
export type Bag = {
  lines: BagLine[];
  count: number;
  subtotalCents: number;
  coupon: { code: string; percentOff: number } | null;
  discountCents: number;
  totalCents: number;
};

/** Null when the visitor has no bag yet, or when it was too old and has been thrown away. */
export const getBag = cache(async (language: Language): Promise<Bag | null> => {
  const sandbox = await currentSandbox();
  if (!sandbox) return null;
  const response = await ask("/cart", sandbox);
  if (!response.ok) return null;
  const bag: ApiBag = await response.json();
  return {
    lines: bag.items.map(({ product, quantity, line_cents }) => ({
      product: inLanguage(product, language),
      quantity,
      lineCents: line_cents,
    })),
    count: bag.count,
    subtotalCents: bag.subtotal_cents,
    coupon: bag.coupon && { code: bag.coupon.code, percentOff: bag.coupon.percent_off },
    discountCents: bag.discount_cents,
    totalCents: bag.total_cents,
  };
});
