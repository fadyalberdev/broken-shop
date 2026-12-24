import Link from "next/link";
import { Suspense } from "react";

import { PencilMark } from "@/components/pencil-mark";
import { ProductPhoto } from "@/components/product-photo";
import { WakingUp } from "@/components/waking-up";
import { currentLanguage } from "@/lib/current-language";
import { dictionaries } from "@/lib/dictionaries";
import type { Language } from "@/lib/languages";
import { formatPrice } from "@/lib/money";
import { getProducts } from "@/lib/shop-api";

async function ContactSheet({ language }: { language: Language }) {
  const words = dictionaries[language];
  const products = await getProducts(language);
  if (products.length === 0) return <p className="min-h-[60vh] py-8">{words.emptyShop}</p>;

  return (
    <ul className="contact-sheet">
      {products.map((product, index) => (
        <li key={product.slug}>
          <Link href={`/${language}/products/${product.slug}`} className="frame">
            <span className="flex justify-between pb-2 text-[13px] text-ink-soft">
              <span aria-hidden="true" className="tabular-nums">
                {index + 1}
              </span>
              <span>{words.categories[product.category]}</span>
            </span>
            <span className="photo">
              <ProductPhoto
                slug={product.slug}
                alt=""
                missing={words.photoComing}
                sizes={
                  index === 0
                    ? "(min-width: 1024px) 920px, 100vw"
                    : "(min-width: 1024px) 450px, (min-width: 640px) 50vw, 100vw"
                }
                preload={index === 0}
              />
              <PencilMark />
            </span>
            <span className="flex flex-wrap items-baseline justify-between gap-x-4 pt-3">
              <span className="font-medium">{product.name}</span>
              <span className="text-ink-soft">{formatPrice(product.priceCents, language)}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default async function Home() {
  const language = await currentLanguage();
  const words = dictionaries[language];
  return (
    <>
      <div className="grid gap-4 pt-8 pb-12 lg:grid-cols-3 lg:items-end lg:gap-6 lg:pt-16 lg:pb-16">
        <h1 className="headline lg:col-span-2">{words.headline}</h1>
        <p className="max-w-md text-ink-soft">{words.intro}</p>
      </div>
      <section aria-label={words.products}>
        <Suspense fallback={<WakingUp language={language} />}>
          <ContactSheet language={language} />
        </Suspense>
      </section>
    </>
  );
}
