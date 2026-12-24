"use client";

import { usePathname } from "next/navigation";

import type { Language } from "@/lib/languages";

const OTHER = {
  en: { code: "ar", name: "العربية" },
  ar: { code: "en", name: "English" },
} as const;

/** Keeps the visitor on the same page. A plain link, because the whole page changes. */
export function LanguageSwitch({ language }: { language: Language }) {
  const other = OTHER[language];
  const path = usePathname().replace(/^\/[^/]+/, "");
  return (
    <a
      href={`/${other.code}${path}`}
      hrefLang={other.code}
      lang={other.code}
      className="-me-3 flex h-11 items-center rounded-lg px-3 text-[15px] transition-colors hover:bg-ink/5"
    >
      {other.name}
    </a>
  );
}
