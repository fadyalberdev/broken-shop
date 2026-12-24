import Link from "next/link";

import { currentLanguage } from "@/lib/current-language";
import { dictionaries } from "@/lib/dictionaries";

export default async function NotFound() {
  const language = await currentLanguage();
  const words = dictionaries[language];
  return (
    <div className="max-w-xl py-16">
      <h1 className="product-title">{words.notFoundTitle}</h1>
      <p className="mt-3 text-ink-soft">{words.notFoundText}</p>
      <Link href={`/${language}`} className="button mt-8">
        {words.allProducts}
      </Link>
    </div>
  );
}
