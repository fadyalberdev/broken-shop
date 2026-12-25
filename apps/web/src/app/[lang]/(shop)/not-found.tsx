import Link from "next/link";

import { currentLanguage } from "@/lib/current-language";
import { dictionaries } from "@/lib/dictionaries";

export default async function NotFound() {
  const language = await currentLanguage();
  const words = dictionaries[language];
  return (
    <div className="wrap notice">
      <h1 className="display heading">{words.notFoundTitle}</h1>
      <p className="lead">{words.notFoundText}</p>
      <Link href={`/${language}/shop`} className="button button-ink">
        {words.shop}
      </Link>
    </div>
  );
}
