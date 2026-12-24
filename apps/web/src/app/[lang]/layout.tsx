import type { Metadata } from "next";
import { Alexandria } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";

import { LanguageSwitch } from "@/components/language-switch";
import { Wordmark } from "@/components/wordmark";
import { currentLanguage } from "@/lib/current-language";
import { dictionaries } from "@/lib/dictionaries";
import { directionOf, LANGUAGES } from "@/lib/languages";

import "../globals.css";

// One family drawn for both scripts, so Latin words inside Arabic text do not look borrowed.
const alexandria = Alexandria({ variable: "--font-alexandria", subsets: ["latin", "arabic"] });

export function generateStaticParams() {
  return LANGUAGES.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const words = dictionaries[await currentLanguage()];
  return {
    title: { default: words.shopName, template: `%s | ${words.shopName}` },
    description: words.intro,
    robots: { index: false }, // private until launch (ticket 29)
  };
}

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const language = await currentLanguage();
  const words = dictionaries[language];
  return (
    <html lang={language} dir={directionOf(language)} className={alexandria.variable}>
      <body className="mx-auto flex min-h-dvh max-w-[1440px] flex-col px-4 antialiased sm:px-8">
        <a
          href="#content"
          className="sr-only rounded-lg bg-ink px-4 py-3 text-paper focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-20"
        >
          {words.skipToContent}
        </a>
        <header className="flex items-center justify-between py-5">
          <Link href={`/${language}`} className="rounded-sm">
            <Wordmark name={words.shopName} />
          </Link>
          {/* No link until the page is known: an early click would lose the product. */}
          <Suspense fallback={<span className="h-11" />}>
            <LanguageSwitch language={language} />
          </Suspense>
        </header>
        <main id="content" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        <footer className="mt-24 border-t border-ink/10 py-8 text-sm text-ink-soft">
          <p>{words.footer}</p>
          <p className="mt-1">{words.photoCredit}</p>
        </footer>
      </body>
    </html>
  );
}
