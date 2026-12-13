"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import NewsletterSignup, { NEWSLETTER_OFFER, NEWSLETTER_STATE_KEY } from "./NewsletterSignup";

const DELAY_MS = 15_000;
/** After a dismissal, stay quiet for two weeks. */
const SNOOZE_MS = 14 * 24 * 60 * 60 * 1000;
/** Never interrupt buying, legal or account pages. */
const QUIET_PATHS = ["/cart", "/checkout", "/admin", "/newsletter", "/cancel-order", "/terms", "/privacy", "/returns", "/accessibility"];

function readState(): "subscribed" | "snoozed" | "open" {
  try {
    const v = window.localStorage.getItem(NEWSLETTER_STATE_KEY) ?? "";
    if (v === "subscribed") return "subscribed";
    const until = Number(v.split(":")[1] ?? 0);
    if (v.startsWith("dismissed:") && Date.now() - until < SNOOZE_MS) return "snoozed";
  } catch {
    // Storage blocked: behave as a first visit.
  }
  return "open";
}

function snooze() {
  try {
    window.localStorage.setItem(NEWSLETTER_STATE_KEY, `dismissed:${Date.now()}`);
  } catch {
    // ignore
  }
}

/**
 * Newsletter offer, non-intrusive:
 * - desktop: a centered dialog after 15s, or earlier on exit intent (pointer leaves the top);
 * - mobile: a slim dismissible banner at the TOP after 15s (the bottom belongs to the
 *   sticky buy bar and WhatsApp), which opens the same dialog when tapped.
 * Once per visit at most; dismissing snoozes it for 14 days; never after signup.
 */
export default function NewsletterPopup() {
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const shown = useRef(false);
  const [banner, setBanner] = useState(false);
  const quiet = QUIET_PATHS.some((p) => pathname.startsWith(p));

  useEffect(() => {
    if (quiet || shown.current || readState() !== "open") return;
    const mobile = window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;

    const show = () => {
      if (shown.current || readState() !== "open") return;
      shown.current = true;
      if (mobile) setBanner(true);
      else dialogRef.current?.showModal();
    };

    const timer = window.setTimeout(show, DELAY_MS);
    const onLeave = (e: MouseEvent) => {
      if (!e.relatedTarget && e.clientY <= 0) show();
    };
    if (!mobile) document.addEventListener("mouseout", onLeave);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("mouseout", onLeave);
    };
  }, [quiet]);

  function dismiss() {
    snooze();
    setBanner(false);
    dialogRef.current?.close();
  }

  return (
    <>
      {banner && !quiet && (
        <div className="fixed inset-x-0 top-0 z-50 flex items-center gap-2 bg-copper-deep px-3 py-2 text-sm text-ivory shadow-[var(--shadow-soft)] md:hidden">
          <button
            type="button"
            onClick={() => {
              setBanner(false);
              dialogRef.current?.showModal();
            }}
            className="min-w-0 flex-1 truncate text-start"
          >
            🎁 10% הנחה על ההזמנה הראשונה · <span className="underline underline-offset-4">להצטרפות</span>
          </button>
          <button
            type="button"
            onClick={dismiss}
            aria-label="סגירה"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xl text-ivory/85 hover:bg-ivory/10"
          >
            ×
          </button>
        </div>
      )}

      <dialog
        ref={dialogRef}
        aria-labelledby="newsletter-popup-title"
        onCancel={snooze}
        onClick={(e) => e.target === e.currentTarget && dismiss()}
        className="m-auto w-[min(92vw,27rem)] overflow-hidden rounded-[1.75rem] bg-white p-0 text-ink shadow-[var(--shadow-lift)] backdrop:bg-ink/40"
      >
        <div className="relative bg-paper px-6 pb-5 pt-8 text-center">
          <button
            type="button"
            onClick={dismiss}
            aria-label="סגירה"
            className="absolute end-3 top-3 flex h-9 w-9 items-center justify-center rounded-full text-2xl font-light text-stone hover:bg-sand/60 hover:text-ink"
          >
            ×
          </button>
          <p className="text-xs tracking-[0.25em] text-copper-deep" dir="ltr">
            THE CU RITUAL
          </p>
          <h2 id="newsletter-popup-title" className="mt-3 text-2xl leading-snug text-ink">
            {NEWSLETTER_OFFER}
          </h2>
          <p className="mt-2 text-sm text-stone">השראה לטקס הבוקר, טיפים לשמירה על הנחושת והטבות לחברי הרשימה.</p>
        </div>
        <div className="px-6 pb-6 pt-4">
          <NewsletterSignup source="popup" onDone={() => window.setTimeout(() => dialogRef.current?.close(), 3500)} />
        </div>
      </dialog>
    </>
  );
}
