"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { pageView } from "@/lib/fpixel";

/**
 * Fires a Meta PageView on client-side route changes (path or query).
 * The initial PageView is sent by the base pixel script, so the first URL is
 * only remembered, never tracked; comparing URLs (instead of a "first render"
 * flag) also keeps React's dev double-effects from sending a duplicate.
 */
export default function PixelRouteTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastUrl = useRef<string | null>(null);

  useEffect(() => {
    const query = searchParams.toString();
    const url = query ? `${pathname}?${query}` : pathname;
    if (lastUrl.current === null) {
      lastUrl.current = url; // first load: the base script already tracked it
      return;
    }
    if (lastUrl.current === url) return;
    lastUrl.current = url;
    // The private admin dashboard is never tracked.
    if (!pathname.startsWith("/admin")) pageView();
  }, [pathname, searchParams]);

  return null;
}
