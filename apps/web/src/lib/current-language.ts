import { notFound } from "next/navigation";
import { lang } from "next/root-params";

import { isLanguage, type Language } from "./languages";

/** The language in the address, for any server component. */
export async function currentLanguage(): Promise<Language> {
  const value = await lang();
  if (!isLanguage(value)) notFound();
  return value;
}
