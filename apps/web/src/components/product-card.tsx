import Link from "next/link";
import type { CSSProperties } from "react";

import type { Words } from "@/lib/dictionaries";
import type { Language } from "@/lib/languages";
import { formatPrice } from "@/lib/money";
import { EMPTY_SHELF, shots } from "@/lib/photos";
import type { Product } from "@/lib/shop-api";

import { QuickAdd } from "./add-to-bag";
import { ProductPhoto } from "./product-photo";

type Props = {
  product: Product;
  language: Language;
  words: Words;
  wide?: boolean;
  preload?: boolean;
};

/** One product on its own sheet of paper. The text sits on the same colour as the photo. */
export function ProductCard({ product, language, words, wide, preload }: Props) {
  const { paper, ink } = shots[product.slug] ?? EMPTY_SHELF;
  return (
    <div
      className={wide ? "card card-wide" : "card"}
      style={{ "--paper": paper, "--ink": ink } as CSSProperties}
    >
      <Link href={`/${language}/products/${product.slug}`} className="card-link">
        <span className="card-photo">
          <ProductPhoto
            slug={product.slug}
            alt=""
            missing={words.photoComing}
            sizes={wide ? "(min-width: 900px) 600px, 100vw" : "(min-width: 900px) 450px, 75vw"}
            preload={preload}
          />
        </span>
        <span className="card-text">
          <span className="display card-name">{product.name}</span>
          {wide && <span className="card-about">{product.description}</span>}
          <span>{formatPrice(product.priceCents, language)}</span>
          {product.soldOut && <span className="sold-out">{words.bag.soldOut}</span>}
        </span>
      </Link>
      {!product.soldOut && (
        <QuickAdd slugs={[product.slug]} words={words.bag} name={product.name} />
      )}
    </div>
  );
}
