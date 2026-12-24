import { connection } from "next/server";
import { cache } from "react";

import type { Category } from "./categories";
import type { Language } from "./languages";

type ApiProduct = {
  slug: string;
  category: Category;
  name_en: string;
  name_ar: string;
  description_en: string;
  description_ar: string;
  price_cents: number;
};

export type Product = Pick<ApiProduct, "slug" | "category"> & {
  name: string;
  description: string;
  priceCents: number;
};

/** A sleeping server and database need a few seconds to wake up. Past this, something is wrong. */
const WAKE_UP_MS = 30_000;

async function ask(path: string): Promise<Response> {
  await connection(); // Everything below runs when someone visits, never during the build.

  const base = process.env.SHOP_API_URL;
  if (!base) throw new Error("SHOP_API_URL is not set");

  const response = await fetch(`${base}/shop${path}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(WAKE_UP_MS),
  });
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
