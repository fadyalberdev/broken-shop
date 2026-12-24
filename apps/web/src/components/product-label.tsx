import { Suspense } from "react";

import { currentLanguage } from "@/lib/current-language";
import { formatPrice } from "@/lib/money";
import { getProducts } from "@/lib/shop-api";

type Props = { slug: string; separator?: string };

async function Label({ slug, separator = " · " }: Props) {
  const language = await currentLanguage();
  // The home page tells its story even when the server is down, only without prices.
  const products = await getProducts(language).catch(() => []);
  const product = products.find((one) => one.slug === slug);
  if (!product) return null;
  return (
    <>
      {product.name}
      {separator}
      <bdi>{formatPrice(product.priceCents, language)}</bdi>
    </>
  );
}

/** A product's name and price, straight from the database. Appears when the server answers. */
export function ProductLabel(props: Props) {
  return (
    <Suspense fallback="…">
      <Label {...props} />
    </Suspense>
  );
}

async function Sum({ slugs }: { slugs: string[] }) {
  const language = await currentLanguage();
  const products = await getProducts(language).catch(() => []);
  const chosen = products.filter((product) => slugs.includes(product.slug));
  if (chosen.length !== slugs.length) return null;
  return formatPrice(
    chosen.reduce((sum, product) => sum + product.priceCents, 0),
    language,
  );
}

export function TotalPrice({ slugs }: { slugs: string[] }) {
  return (
    <Suspense fallback="…">
      <Sum slugs={slugs} />
    </Suspense>
  );
}
