import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ProductPhoto } from "@/components/product-photo";
import { WakingUp } from "@/components/waking-up";
import { currentLanguage } from "@/lib/current-language";
import { dictionaries } from "@/lib/dictionaries";
import { formatPrice } from "@/lib/money";
import { getProduct } from "@/lib/shop-api";

type Props = PageProps<"/[lang]/products/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  // If the API is down the page itself says so. A missing title must not add a second failure.
  const product = await getProduct(slug, await currentLanguage()).catch(() => null);
  return product ? { title: product.name, description: product.description } : {};
}

async function ProductDetails({ params }: Pick<Props, "params">) {
  const { slug } = await params;
  const language = await currentLanguage();
  const words = dictionaries[language];
  const product = await getProduct(slug, language);
  if (!product) notFound();

  return (
    <article className="grid gap-8 lg:grid-cols-3 lg:gap-12">
      <div className="relative aspect-3/2 overflow-hidden rounded-sm lg:col-span-2">
        <ProductPhoto
          slug={product.slug}
          alt={product.name}
          missing={words.photoComing}
          sizes="(min-width: 1024px) 920px, 100vw"
          preload
        />
      </div>
      <div className="lg:self-end">
        <p className="text-sm text-ink-soft">{words.categories[product.category]}</p>
        <h1 className="product-title mt-2">{product.name}</h1>
        <p className="mt-4 max-w-prose text-ink-soft">{product.description}</p>
        <p className="mt-8 text-2xl">{formatPrice(product.priceCents, language)}</p>
      </div>
    </article>
  );
}

export default async function ProductPage({ params }: Props) {
  const language = await currentLanguage();
  return (
    <>
      <Link
        href={`/${language}`}
        className="-ms-3 mb-4 inline-flex h-11 items-center gap-2 rounded-lg px-3 text-[15px] transition-colors hover:bg-ink/5"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 18 18"
          className="size-[18px] rtl:-scale-x-100"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M15 9H3m5-5L3 9l5 5" />
        </svg>
        {dictionaries[language].allProducts}
      </Link>
      <Suspense fallback={<WakingUp language={language} />}>
        <ProductDetails params={params} />
      </Suspense>
    </>
  );
}
