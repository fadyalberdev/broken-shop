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
    <div role="alert" className="wrap notice">
      <h1 className="display heading">{words.errorTitle}</h1>
      <p className="lead">{words.errorText}</p>
      <button type="button" onClick={() => retry()} className="button button-ink">
        {words.tryAgain}
      </button>
    </div>
  );
}
