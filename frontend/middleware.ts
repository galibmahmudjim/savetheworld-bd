import { NextResponse, type NextRequest } from "next/server";

/**
 * Keeps links to the old route names working.
 *
 * The routes were renamed from mixed-case folder names (`/Main`, `/FAQ`,
 * `/Kidscorner1`, `/Facts&Figs`) to lowercase hyphenated paths. Anything
 * already published — a bookmark, a shared link, a search result — must still
 * land in the right place.
 *
 * This is middleware rather than a `redirects()` entry in next.config.mjs
 * because `source` there is matched case-insensitively: a rule from "/Main" to
 * "/main" also matches "/main" and redirects it to itself, so every renamed
 * route returned 308 forever. An exact `Map` lookup is case-sensitive, so
 * "/main" simply misses and is served normally.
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

export function middleware(request: NextRequest): NextResponse {
  const { pathname, search } = request.nextUrl;

  const target = RENAMED.get(pathname);
  if (target) {
    const url = new URL(`${target}${search}`, request.url);
    // 308 keeps the method and tells crawlers the move is permanent.
    return NextResponse.redirect(url, 308);
  }

  return NextResponse.next();
}

export const config = {
  /*
    Skip the API proxy, Next's own assets and static files. Without this the
    middleware would run on every image request for no reason.
  */
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|images|font).*)"],
};
