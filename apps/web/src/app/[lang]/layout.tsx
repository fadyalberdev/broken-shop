import type { Metadata } from "next";
import { Lalezar, Readex_Pro } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";

import { LanguageSwitch } from "@/components/language-switch";
import { Wordmark } from "@/components/wordmark";
import { currentLanguage } from "@/lib/current-language";
import { dictionaries } from "@/lib/dictionaries";
import { directionOf, LANGUAGES, type Language } from "@/lib/languages";
import { getBag } from "@/lib/shop-api";

import "../globals.css";

// Both families are drawn for both scripts, so Latin words inside Arabic text do not look borrowed.
const lalezar = Lalezar({
  variable: "--font-lalezar",
  weight: "400",
  subsets: ["latin", "arabic"],
});
const readex = Readex_Pro({ variable: "--font-readex", subsets: ["latin", "arabic"] });

export function generateStaticParams() {
  return LANGUAGES.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const words = dictionaries[await currentLanguage()];
  return {
    title: { default: words.shopName, template: `%s | ${words.shopName}` },
    description: words.description,
    robots: { index: false }, // private until launch (ticket 29)
  };
}

/** Without an answer from the server the link still works, only without a number. */
async function BagCount({ language }: { language: Language }) {
  const bag = await getBag(language).catch(() => null);
  return <b aria-live="polite">{bag?.count ?? 0}</b>;
}

/** Nobody should ever wonder whether a bug is real. */
async function BugNotice({ language }: { language: Language }) {
  const bag = await getBag(language).catch(() => null);
  if (!bag?.bugs.length) return null;
  const words = dictionaries[language].bugs;
  return (
    <aside className="bug-notice" aria-label={words.title}>
      <p className="wrap">
        <span>
          {words.notice} <b>{bag.bugs.map((bug) => words.list[bug].name).join(" + ")}</b>
        </span>
        <Link href={`/${language}/bugs`}>{words.noticeLink}</Link>
      </p>
    </aside>
  );
}

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const language = await currentLanguage();
  const words = dictionaries[language];
  const home = `/${language}`;
  return (
    <html
      lang={language}
      dir={directionOf(language)}
      className={`${lalezar.variable} ${readex.variable}`}
    >
      <body className="flex min-h-dvh flex-col antialiased">
        <a href="#content" className="skip-link">
          {words.skipToContent}
        </a>
        <Suspense>
          <BugNotice language={language} />
        </Suspense>
        <header className="site-header wrap">
          <Link href={home}>
            <Wordmark name={words.shopName} />
          </Link>
          <nav aria-label={words.menu}>
            <Link href={`${home}/shop`}>{words.shop}</Link>
            <Link href={`${home}#light`} className="wide-only">
              {words.findYourLight}
            </Link>
            <Link href={`${home}#kit`} className="wide-only">
              {words.firstRollKit}
            </Link>
          </nav>
          {/* No link until the page is known: an early click would lose the product. */}
          <Suspense>
            <LanguageSwitch language={language} />
          </Suspense>
          <Link href={`${home}/bag`} className="bag-link">
            {words.bag.link}
            <Suspense fallback={<b className="invisible">0</b>}>
              <BagCount language={language} />
            </Suspense>
          </Link>
        </header>
        <main id="content" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        <footer className="site-footer">
          <div className="wrap">
            <Wordmark name={words.shopName} large />
            <p>{words.footer}</p>
            <ul>
              <li>
                <Link href={`${home}/shop`}>{words.shop}</Link>
              </li>
              <li>
                <Link href={`${home}#light`}>{words.findYourLight}</Link>
              </li>
              <li>
                <Link href={`${home}#kit`}>{words.firstRollKit}</Link>
              </li>
              <li>
                <Link href={`${home}/bugs`}>{words.bugs.title}</Link>
              </li>
            </ul>
          </div>
        </footer>
      </body>
    </html>
  );
}
