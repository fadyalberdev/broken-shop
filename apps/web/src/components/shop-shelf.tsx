"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Fragment } from "react";

import { CATEGORIES, type Category } from "@/lib/categories";
import type { Words } from "@/lib/dictionaries";
import type { Language } from "@/lib/languages";
import { scenes } from "@/lib/scenes";
import type { Product } from "@/lib/shop-api";

import { ProductCard } from "./product-card";

/** Cards that take two columns when everything is shown, so the grid has a rhythm. */
const WIDE = ["halcyon-35", "cedar-45", "meridian-135", "stilt-tripod"];
const LIGHT_TILE_AFTER = "meridian-135";

function LightTile({ language, words }: { language: Language; words: Words }) {
  return (
    <Link href={`/${language}#light`} className="light-tile">
      <Image
        src={scenes.noon.photo}
        alt=""
        fill
        sizes="(min-width: 1240px) 1240px, 100vw"
        className="object-cover object-[50%_48%]"
      />
      <span>
        <b className="display">{words.notSure}</b>
        {words.startWithLight}
      </span>
    </Link>
  );
}

type Props = { products: Product[]; language: Language; words: Words };

/** The choice lives in the address, so a filtered shelf can be shared or opened from the home page. */
export function ShopShelf({ products, language, words }: Props) {
  const asked = useSearchParams().get("category");
  const chosen = CATEGORIES.find((category) => category === asked);
  const shown = products.filter((product) => !chosen || product.category === chosen);

  function choose(category?: Category) {
    window.history.replaceState(null, "", category ? `?category=${category}` : "?");
  }

  return (
    <>
      <div className="chips" role="group" aria-label={words.show}>
        <button type="button" aria-pressed={!chosen} onClick={() => choose()}>
          {words.everything} {products.length}
        </button>
        {CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            aria-pressed={chosen === category}
            onClick={() => choose(category)}
          >
            {words.categories[category]}{" "}
            {products.filter((product) => product.category === category).length}
          </button>
        ))}
      </div>
      <ul className="shelf">
        {shown.map((product, index) => {
          // On a filtered shelf only an odd one out is wide, so no row has a hole.
          const wide = chosen ? index === 0 && shown.length % 2 === 1 : WIDE.includes(product.slug);
          return (
            <Fragment key={product.slug}>
              <li className={wide ? "shelf-wide" : undefined}>
                <ProductCard
                  product={product}
                  language={language}
                  words={words}
                  wide={wide}
                  preload={index === 0}
                />
              </li>
              {!chosen && product.slug === LIGHT_TILE_AFTER && (
                <li className="shelf-row">
                  <LightTile language={language} words={words} />
                </li>
              )}
            </Fragment>
          );
        })}
      </ul>
    </>
  );
}
