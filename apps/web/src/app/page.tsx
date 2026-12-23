import { Suspense } from "react";

import { WakingUp } from "@/components/waking-up";
import { formatPrice } from "@/lib/money";
import { getProduct } from "@/lib/shop-api";

async function FeaturedProduct() {
  const product = await getProduct("halcyon-35");
  return (
    <article>
      <h2 className="text-2xl font-semibold">{product.name}</h2>
      <p className="mt-2">{product.description}</p>
      <p className="mt-4 text-xl">{formatPrice(product.price_cents)}</p>
    </article>
  );
}

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-xl px-6 py-16">
      <h1 className="mb-10 text-sm">Camera shop (first version)</h1>
      <Suspense fallback={<WakingUp />}>
        <FeaturedProduct />
      </Suspense>
    </main>
  );
}
