import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LOCALE, LOCALES } from "@/lib/i18n/locales";

/**
 * Two jobs, in order.
 *
 * 1. Redirect the old mixed-case route names permanently. The routes were
 *    renamed to lowercase hyphenated paths, and anything already published —
 *    a bookmark, a shared link, a search result — must still land correctly.
 *
 *    This cannot live in `redirects()` in next.config.mjs: `source` there is
 *    matched case-insensitively, so a rule from "/Main" to "/main" also
 *    matches "/main" and sends it back to itself. An exact Map lookup is
 *    case-sensitive, so the new path simply misses.
 *
 * 2. Rewrite unprefixed paths onto the default locale. The route tree lives
 *    under `app/[locale]`, but English is published without a prefix, so
 *    `/main` is rewritten to `/en/main` while `/bn/main` passes through. A
 *    rewrite, not a redirect: the visitor's URL stays clean.
 */
const RENAMED = new Map<string, string>([
  ["/Main", "/main"],
  ["/Home", "/home"],
  ["/Plastic-threat", "/plastic-threat"],
  ["/Facts&Figs", "/facts-and-figures"],
  ["/3R", "/3r"],
  ["/FAQ", "/faq"],
  ["/Kidscorner1", "/kids"],
  ["/Kidscorner1/Alternatives", "/kids/alternatives"],
]);

function hasLocalePrefix(pathname: string): boolean {
  return LOCALES.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );
}

export function middleware(request: NextRequest): NextResponse {
  const { pathname, search } = request.nextUrl;

  const renamed = RENAMED.get(pathname);
  if (renamed) {
    // 308 keeps the method and marks the move permanent for crawlers.
    return NextResponse.redirect(new URL(`${renamed}${search}`, request.url), 308);
  }

  if (hasLocalePrefix(pathname)) {
    return NextResponse.next();
  }

  const url = request.nextUrl.clone();
  url.pathname = `/${DEFAULT_LOCALE}${pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  /*
    Skip the API proxy, Next's own assets and anything served from public/.
    Without this every image request would pay for a middleware invocation.
  */
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|images|font|kids-story).*)",
  ],
};
