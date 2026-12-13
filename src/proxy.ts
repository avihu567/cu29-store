// First-party Meta click/browser IDs, set on landing so every Conversions API
// event can carry fbc and fbp, even when the pixel script is blocked or loads late.
//
//   _fbc = fb.1.<timestamp_ms>.<fbclid>   set when the URL has ?fbclid= and the
//                                          cookie is missing (or holds another click)
//   _fbp = fb.1.<timestamp_ms>.<random>   set when missing
//
// Both last 90 days, the same names and format the Meta Pixel uses, so the pixel
// reads and keeps them. Cookies set by the server (not by JS) are not cut to
// 7 days by Safari, which keeps attribution for later purchases.
import { NextResponse, type NextRequest } from "next/server";

const MAX_AGE = 60 * 60 * 24 * 90;

function cookieDomain(host: string): string | undefined {
  // The pixel stores its cookies on the root domain; match it on the live site.
  return /(^|\.)cu29ritual\.com$/.test(host) ? ".cu29ritual.com" : undefined;
}

export function proxy(request: NextRequest) {
  const fbclid = request.nextUrl.searchParams.get("fbclid")?.trim();
  const fbc = request.cookies.get("_fbc")?.value;
  const fbp = request.cookies.get("_fbp")?.value;

  const setFbc = !!fbclid && (!fbc || !fbc.endsWith(`.${fbclid}`));
  const setFbp = !fbp;
  if (!setFbc && !setFbp) return NextResponse.next();

  const now = Date.now();
  const options = {
    path: "/",
    maxAge: MAX_AGE,
    sameSite: "lax" as const,
    secure: request.nextUrl.protocol === "https:",
    domain: cookieDomain(request.nextUrl.hostname),
  };

  const newFbc = setFbc ? `fb.1.${now}.${fbclid}` : undefined;
  const newFbp = setFbp ? `fb.1.${now}.${Math.floor(1e9 + Math.random() * 9e9)}` : undefined;

  const response = NextResponse.next();
  if (newFbc) response.cookies.set("_fbc", newFbc, options);
  if (newFbp) response.cookies.set("_fbp", newFbp, options);
  return response;
}

export const config = {
  // Pages only: not API routes, Next.js assets, admin or files with an extension.
  matcher: ["/((?!api/|_next/|admin|.*\\.[\\w]+$).*)"],
};
