import { NextResponse, type NextRequest } from "next/server";
import { locales } from "@/i18n/config";

// The top page is the live design (public/live/index.html). It picks its language
// itself (browser language first, then the visitor's choice), so "/" serves it
// directly and the earlier per-language placeholder URLs (/ja, /en …) lead back to "/".
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === "/") {
    req.nextUrl.pathname = "/live/index.html";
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
