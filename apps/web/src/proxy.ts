import { NextResponse, type NextRequest } from "next/server";

import { chooseLanguage, isLanguage, LANGUAGE_COOKIE } from "@/lib/languages";

/** Sends addresses without a language to the right one, and remembers the last one used. */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const inAddress = pathname.split("/")[1];
  const saved = request.cookies.get(LANGUAGE_COOKIE)?.value;

  if (!isLanguage(inAddress)) {
    const language = chooseLanguage(saved, request.headers.get("accept-language"));
    const url = request.nextUrl.clone();
    url.pathname = `/${language}${pathname === "/" ? "" : pathname}`;
    return NextResponse.redirect(url);
  }

  const response = NextResponse.next();
  // Only a page the visitor really opened counts, not one loaded ahead of a click.
  if (saved !== inAddress && request.headers.get("sec-fetch-dest") === "document") {
    response.cookies.set(LANGUAGE_COOKIE, inAddress, {
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next|.*\\..*).*)"], // Pages only: skip Next's own files and anything with a dot.
};
