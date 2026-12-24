import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { BagLine } from "@/components/bag-line";
import { CheckOutButton } from "@/components/check-out-button";
import { CouponForm } from "@/components/coupon-form";
import { Amounts, PurchaseLine } from "@/components/purchase";
import { WakingUp } from "@/components/waking-up";
import { removeCoupon } from "@/lib/shop-actions";
import { currentLanguage } from "@/lib/current-language";
import { dictionaries } from "@/lib/dictionaries";
import type { Language } from "@/lib/languages";
import { getBag, type Bag } from "@/lib/shop-api";

export async function generateMetadata(): Promise<Metadata> {
  return { title: dictionaries[await currentLanguage()].bag.title };
}

function Lines({ bag, language }: { bag: Bag; language: Language }) {
  const words = dictionaries[language];
  return (
    <ul className="bag-lines">
      {bag.lines.map((line) => {
        const { product, quantity } = line;
        return (
          <BagLine
            key={product.slug}
            slug={product.slug}
            name={product.name}
            quantity={quantity}
            soldOut={product.soldOut}
            words={words.bag}
          >
            <PurchaseLine line={line} language={language} />
          </BagLine>
        );
      })}
    </ul>
  );
}

function Totals({ bag, language }: { bag: Bag; language: Language }) {
  const words = dictionaries[language].bag;
  return (
    <section className="bag-total" aria-label={words.total}>
      <Amounts purchase={bag} language={language} />
      {bag.coupon ? (
        <form action={removeCoupon}>
          <button type="submit" className="text-button">
            {words.removeCoupon}
          </button>
        </form>
      ) : (
        <CouponForm words={words} />
      )}
      {bag.count > 0 && <CheckOutButton language={language} words={words} />}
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
