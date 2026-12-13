"use client";

import { useId, useState } from "react";
import { setCoupon } from "@/lib/cart";

export const NEWSLETTER_OFFER = "הצטרפו לריטואל וקבלו 10% הנחה על ההזמנה הראשונה";
/** Remembers in this browser that the visitor signed up (hides the popup/banner). */
export const NEWSLETTER_STATE_KEY = "cu29-newsletter";

/**
 * Newsletter signup (footer and popup). The welcome code is never shown on the
 * site before signing up: the server returns it on success, it's applied to the
 * cart automatically, shown here once, and emailed (welcome email).
 * Signing up is the explicit consent the anti-spam law requires; the note says so.
 */
export default function NewsletterSignup({
  source,
  tone = "light",
  onDone,
}: {
  source: "footer" | "popup";
  tone?: "light" | "dark";
  onDone?: () => void;
}) {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState(""); // honeypot, hidden from people
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");
  const [code, setCode] = useState("");
  const inputId = useId();
  const noteId = useId();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setState("error");
      setMessage("כתובת האימייל לא תקינה. בדקו ונסו שוב.");
      return;
    }
    setState("loading");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), source, website }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json()) as { coupon?: string };
      if (data.coupon) {
        setCoupon(data.coupon);
        setCode(data.coupon);
      }
      try {
        window.localStorage.setItem(NEWSLETTER_STATE_KEY, "subscribed");
      } catch {
        // ignore
      }
      setState("done");
      onDone?.();
    } catch {
      setState("error");
      setMessage("לא הצלחנו לרשום אתכם כרגע. נסו שוב בעוד רגע.");
    }
  }

  const dark = tone === "dark";

  if (state === "done") {
    return (
      <div role="status" className={`rounded-2xl px-5 py-4 text-center ${dark ? "bg-ivory/10" : "bg-white ring-1 ring-line/60"}`}>
        <p className={`text-[15px] ${dark ? "text-ivory" : "text-ink"}`}>ברוכים הבאים לריטואל!</p>
        {code ? (
          <>
            <p className={`mt-2 text-sm ${dark ? "text-ivory/80" : "text-stone"}`}>קוד הקופון שלכם:</p>
            <p dir="ltr" className="mx-auto mt-1 inline-block rounded-xl border border-dashed border-copper px-4 py-1.5 text-lg tracking-[0.2em] text-ink">
              {code}
            </p>
            <p className={`mt-2 text-sm ${dark ? "text-ivory/80" : "text-stone"}`}>
              הוא כבר הופעל בסל הקניות שלכם (10% הנחה על ההזמנה הראשונה), ושלחנו אותו גם למייל.
            </p>
          </>
        ) : (
          <p className={`mt-1 text-sm ${dark ? "text-ivory/80" : "text-stone"}`}>שלחנו אליכם מייל עם קוד הקופון.</p>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-2">
      <label htmlFor={inputId} className="sr-only">
        כתובת אימייל
      </label>
      <div className="flex gap-2">
        <input
          id={inputId}
          type="email"
          inputMode="email"
          autoComplete="email"
          dir="ltr"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@example.com"
          aria-describedby={noteId}
          aria-invalid={state === "error" ? true : undefined}
          className="min-w-0 flex-1 rounded-full border border-line bg-white px-4 py-3 text-end text-[15px] text-ink placeholder:text-stone-muted focus:border-copper/60 focus:outline-none focus:ring-2 focus:ring-copper/25"
        />
        <button
          type="submit"
          disabled={state === "loading"}
          className="btn-copper shrink-0 rounded-full px-5 py-3 text-sm disabled:opacity-60"
        >
          {state === "loading" ? "רגע…" : "הצטרפות"}
        </button>
      </div>
      {/* Honeypot: invisible to people, bots fill it in. */}
      <input
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        className="absolute h-0 w-0 opacity-0"
        name="website"
      />
      {state === "error" && (
        <p role="alert" className={`text-xs ${dark ? "text-ivory" : "text-red-700"}`}>
          {message}
        </p>
      )}
      <p id={noteId} className={`text-xs leading-5 ${dark ? "text-ivory/70" : "text-stone"}`}>
        בהרשמה אתם מסכימים לקבל מאיתנו מיילים שיווקיים. אפשר להסיר את עצמכם בכל עת.
      </p>
    </form>
  );
}
