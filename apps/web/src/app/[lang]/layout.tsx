import type { Metadata } from "next";
import { Lalezar, Readex_Pro } from "next/font/google";

import { currentLanguage } from "@/lib/current-language";
import { dictionaries } from "@/lib/dictionaries";
import { directionOf, LANGUAGES } from "@/lib/languages";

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

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const language = await currentLanguage();
  return (
    <html
      lang={language}
      dir={directionOf(language)}
      className={`${lalezar.variable} ${readex.variable}`}
    >
      <body className="flex min-h-dvh flex-col antialiased">
        <a href="#content" className="skip-link">
          {dictionaries[language].skipToContent}
        </a>
        {children}
      </body>
    </html>
  );
}
