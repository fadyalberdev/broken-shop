import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type CSSProperties } from "react";

import { BagLine } from "@/components/bag-line";
import { CouponForm } from "@/components/coupon-form";
import { ProductPhoto } from "@/components/product-photo";
import { WakingUp } from "@/components/waking-up";
import { removeCoupon } from "@/lib/bag-actions";
import { currentLanguage } from "@/lib/current-language";
import { dictionaries } from "@/lib/dictionaries";
import type { Language } from "@/lib/languages";
import { formatPrice } from "@/lib/money";
import { EMPTY_SHELF, shots } from "@/lib/photos";
import { getBag, type Bag } from "@/lib/shop-api";

export async function generateMetadata(): Promise<Metadata> {
  return { title: dictionaries[await currentLanguage()].bag.title };
}

function Lines({ bag, language }: { bag: Bag; language: Language }) {
  const words = dictionaries[language];
  return (
    <ul className="bag-lines">
      {bag.lines.map(({ product, quantity, lineCents }) => {
        const { paper, ink } = shots[product.slug] ?? EMPTY_SHELF;
        return (
          <BagLine
            key={product.slug}
            slug={product.slug}
            name={product.name}
            quantity={quantity}
            soldOut={product.soldOut}
            words={words.bag}
          >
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
                <span>
                  {product.soldOut ? words.bag.soldOutLine : formatPrice(lineCents, language)}
                </span>
              </span>
            </Link>
          </BagLine>
        );
      })}
    </ul>
  );
}

function Totals({ bag, language }: { bag: Bag; language: Language }) {
  const words = dictionaries[language].bag;
  const { coupon } = bag;
  const [beforeCode, afterCode] = words.couponLine
    .replace("{percent}", String(coupon?.percentOff))
    .split("{code}");
  return (
    <section className="bag-total" aria-label={words.total}>
      <dl aria-live="polite">
        {coupon && (
          <>
            <div>
              <dt>{words.beforeCoupon}</dt>
              <dd>{formatPrice(bag.subtotalCents, language)}</dd>
            </div>
            <div>
              <dt>
                {beforeCode}
                <bdi>{coupon.code}</bdi>
                {afterCode}
              </dt>
              <dd>{formatPrice(-bag.discountCents, language)}</dd>
            </div>
          </>
        )}
        <div className="bag-sum">
          <dt>{words.total}</dt>
          <dd className="display">{formatPrice(bag.totalCents, language)}</dd>
        </div>
      </dl>
      {coupon ? (
        <form action={removeCoupon}>
          <button type="submit" className="text-button">
            {words.removeCoupon}
          </button>
        </form>
      ) : (
        <CouponForm words={words} />
      )}
      <p className="bag-note">{words.noCheckout}</p>
    </section>
  );
}

async function BagContents({ language }: { language: Language }) {
  const words = dictionaries[language];
  const bag = await getBag(language);
  if (!bag?.lines.length) {
    return (
      <div className="bag-empty">
        <p className="display">{words.bag.empty}</p>
        <p className="lead">{words.bag.emptyText}</p>
        <Link href={`/${language}/shop`} className="button button-ink">
          {words.shop}
        </Link>
      </div>
    );
  }
  return (
    <div className="bag-grid">
      <Lines bag={bag} language={language} />
      <Totals bag={bag} language={language} />
    </div>
  );
}

export default async function BagPage() {
  const language = await currentLanguage();
  return (
    <div className="bag-page">
      <div className="wrap shop-title">
        <h1 id="bag-title" tabIndex={-1} className="display outline-none">
          {dictionaries[language].bag.title}
        </h1>
      </div>
      <Suspense fallback={<WakingUp language={language} />}>
        <div className="wrap">
          <BagContents language={language} />
        </div>
      </Suspense>
    </div>
  );
}
