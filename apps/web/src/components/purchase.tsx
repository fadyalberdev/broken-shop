import Link from "next/link";
import type { CSSProperties } from "react";

import { dictionaries } from "@/lib/dictionaries";
import type { Language } from "@/lib/languages";
import { formatPrice } from "@/lib/money";
import { EMPTY_SHELF, shots } from "@/lib/photos";
import type { Line, Purchase } from "@/lib/shop-api";

import { ProductPhoto } from "./product-photo";

/** One product in a bag or an order, on its own paper. */
export function PurchaseLine({
  line: { product, quantity, lineCents },
  language,
  showQuantity,
}: {
  line: Line;
  language: Language;
  showQuantity?: boolean;
}) {
  const words = dictionaries[language];
  const { paper, ink } = shots[product.slug] ?? EMPTY_SHELF;
  return (
    <Link
      href={`/${language}/products/${product.slug}`}
      className="bag-product"
      style={{ "--paper": paper, "--ink": ink } as CSSProperties}
    >
      <span className="bag-photo">
        <ProductPhoto
          slug={product.slug}
          alt=""
          sizes="(min-width: 900px) 240px, 170px"
          missing={words.photoComing}
        />
      </span>
      <span className="bag-text">
        <span className="display card-name">{product.name}</span>
        {showQuantity && (
          <span>
            {words.bag.quantity}: {quantity}
          </span>
        )}
        <span>
          {product.soldOut && !showQuantity
            ? words.bag.soldOutLine
            : formatPrice(lineCents, language)}
        </span>
      </span>
    </Link>
  );
}

export function Amounts({
  purchase,
  language,
  brokenArabic,
}: {
  purchase: Purchase;
  language: Language;
  brokenArabic?: boolean;
}) {
  const words = dictionaries[language].bag;
  const { coupon } = purchase;
  let discount = formatPrice(-purchase.discountCents, language);
  // PLANTED BUG: without these hidden marks the minus sign jumps to the other side in Arabic.
  if (brokenArabic) discount = discount.replace(/[\u2066\u2069]/g, "");
  const [beforeCode, afterCode] = words.couponLine
    .replace("{percent}", String(coupon?.percentOff))
    .split("{code}");
  return (
    <dl aria-live="polite">
      {coupon && (
        <>
          <div>
            <dt>{words.beforeCoupon}</dt>
            <dd>{formatPrice(purchase.subtotalCents, language)}</dd>
          </div>
          <div>
            <dt>
              {beforeCode}
              <bdi>{coupon.code}</bdi>
              {afterCode}
            </dt>
            <dd>{discount}</dd>
          </div>
        </>
      )}
      <div className="bag-sum">
        <dt>{words.total}</dt>
        <dd className="display">{formatPrice(purchase.totalCents, language)}</dd>
      </div>
    </dl>
  );
}
