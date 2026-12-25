import type { Metadata } from "next";
import Link from "next/link";

import { OnCallGame } from "@/components/on-call/on-call-game";
import { Wordmark } from "@/components/wordmark";
import { currentLanguage } from "@/lib/current-language";
import { dictionaries } from "@/lib/dictionaries";

export async function generateMetadata(): Promise<Metadata> {
  return { title: dictionaries[await currentLanguage()].onCall };
}

/** Behind the counter: the shop's own menu, bag and footer stay outside. */
export default async function OnCallPage() {
  const language = await currentLanguage();
  const words = dictionaries[language];
  const home = `/${language}`;
  return (
    <div className="on-call">
      <header className="wrap">
        <Link href={home}>
          <Wordmark name={words.shopName} />
        </Link>
        <span className="display">{words.onCallShort}</span>
      </header>
      <main id="content" tabIndex={-1} className="outline-none">
        {language === "en" ? (
          <OnCallGame shopLink={home} />
        ) : (
          <div className="wrap notice">
            <h1 className="display heading">{words.onCall}</h1>
            <p className="lead">{words.onCallEnglishOnly}</p>
            {/* A plain link, because the language of the whole page changes. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/en/on-call" hrefLang="en" className="button button-sun">
              {words.onCallInEnglish}
            </a>
          </div>
        )}
      </main>
    </div>
  );
}
