import { NextResponse, type NextRequest } from "next/server";
import { locales } from "@/i18n/config";

// The top page is the live design (public/live/index.html). It picks its language
// itself (browser language first, then the visitor's choice), so "/" serves it
// directly and the earlier per-language placeholder URLs (/ja, /en …) lead back to "/".
// Every page of the site is the same live design; the page reads its own path and shows
// that page (a field such as /music, or /chronology, /images, /web, /names).
// Keep this list in step with PG_CAT / PG_SHOW in the live page.
const pages = [
  "research", "history", "thought", "people", "music", "art", "places", "organizations", "treaties",
  "observances", "words", "symbols", "education", "sports", "law", "everyday", "surveys", "observation",
  "chronology", "dictionary", "images", "web", "names",
] as const;

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const page = pathname.replace(/\/+$/, "").slice(1);
  if (pathname === "/" || (pages as readonly string[]).includes(page)) {
    // The live design with this page's share tags (src/app/api/page/[[...p]]/route.ts).
    req.nextUrl.pathname = page ? `/api/page/${page}` : "/api/page";
    return NextResponse.rewrite(req.nextUrl);
  }
  if (locales.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`))) {
    req.nextUrl.pathname = "/";
    return NextResponse.redirect(req.nextUrl, 308);
  }
}

export const config = {
  matcher: ["/((?!_next|api|prototype|live|favicon.ico|.*\\..*).*)"],
};
