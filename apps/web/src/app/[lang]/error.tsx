"use client";

import { useParams } from "next/navigation";
import { useEffect } from "react";

import { dictionaries } from "@/lib/dictionaries";
import { isLanguage } from "@/lib/languages";

export default function ShopError({ error, retry }: { error: unknown; retry: () => void }) {
  const { lang } = useParams();
  const words = dictionaries[isLanguage(lang) ? lang : "en"];

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="max-w-xl py-16">
      <h1 className="product-title">{words.errorTitle}</h1>
      <p className="mt-3 text-ink-soft">{words.errorText}</p>
      <button type="button" onClick={() => retry()} className="button mt-8">
        {words.tryAgain}
      </button>
    </div>
  );
}
