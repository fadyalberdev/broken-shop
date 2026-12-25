import type { Metadata } from "next";
import { Suspense } from "react";

import { ShopShelf } from "@/components/shop-shelf";
import { WakingUp } from "@/components/waking-up";
import { currentLanguage } from "@/lib/current-language";
import { dictionaries } from "@/lib/dictionaries";
import type { Language } from "@/lib/languages";
import { getProducts } from "@/lib/shop-api";

export async function generateMetadata(): Promise<Metadata> {
  return { title: dictionaries[await currentLanguage()].shop };
}

async function Shelf({ language }: { language: Language }) {
  const words = dictionaries[language];
  const products = await getProducts(language);
  if (products.length === 0) return <p className="wrap min-h-[60vh] py-8">{words.emptyShop}</p>;
  return (
    <div className="wrap">
      <ShopShelf products={products} language={language} words={words} />
    </div>
  );
}

export default async function ShopPage() {
  const language = await currentLanguage();
  const words = dictionaries[language];
  return (
    <>
      <div className="wrap shop-title">
        <h1 className="display">{words.shopTitle}</h1>
        <p className="lead">{words.shopIntro}</p>
      </div>
      <Suspense fallback={<WakingUp language={language} />}>
        <Shelf language={language} />
      </Suspense>
    </>
  );
}
