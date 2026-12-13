"use client";

import { useId, useState } from "react";
import { setCoupon, useCoupon } from "@/lib/cart";
import { normalizeCouponInput } from "@/lib/coupons";

/**
 * Coupon entry for the cart and checkout summaries. Codes are checked by the
 * server (/api/coupon), so they never appear in the site's code; "first order
 * only" is checked again when the order is saved.
 */
export default function CouponField({ note }: { note?: string }) {
  const applied = useCoupon();
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  const inputId = useId();
  const errorId = useId();

  if (applied) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-2xl bg-copper-pale/40 px-4 py-2.5 text-sm ring-1 ring-copper/25">
        <span className="text-copper-dark">
          ✓ קופון <span dir="ltr" className="font-medium">{applied}</span> הופעל
        </span>
        <button
          type="button"
          onClick={() => setCoupon(null)}
          className="text-xs text-stone underline-offset-4 hover:text-ink hover:underline"
        >
          הסרה
        </button>
      </div>
    );
  }

  async function apply(e: React.FormEvent) {
    e.preventDefault();
    const typed = normalizeCouponInput(value);
    if (!typed) {
      setError("הקוד לא תקין. בדקו את האיות ונסו שוב.");
      return;
    }
    setChecking(true);
    try {
      const res = await fetch("/api/coupon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: typed }),
      });
      const data = (await res.json()) as { valid?: boolean; code?: string };
      if (data.valid && data.code) {
        setError("");
        setCoupon(data.code);
        setValue("");
      } else {
        setError("הקוד לא תקין. בדקו את האיות ונסו שוב.");
      }
    } catch {
      setError("לא הצלחנו לבדוק את הקוד כרגע. נסו שוב בעוד רגע.");
    } finally {
      setChecking(false);
    }
  }

  return (
    <form onSubmit={apply} noValidate className="space-y-1.5">
      <label htmlFor={inputId} className="sr-only">
        קוד קופון
      </label>
      <div className="flex gap-2">
        <input
          id={inputId}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="קוד קופון"
          autoComplete="off"
          autoCapitalize="characters"
          dir="ltr"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="min-w-0 flex-1 rounded-full border border-line bg-white px-4 py-2.5 text-end text-sm text-ink placeholder:text-stone-muted focus:border-copper/60 focus:outline-none focus:ring-2 focus:ring-copper/25"
        />
        <button
          type="submit"
          disabled={checking}
          className="shrink-0 rounded-full border border-ink/20 bg-white px-4 py-2.5 text-sm text-ink hover:border-copper/60 disabled:opacity-60"
        >
          {checking ? "בודקים…" : "הפעלה"}
        </button>
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-xs text-red-700">
          {error}
        </p>
      )}
      {note && !error && <p className="text-xs text-stone">{note}</p>}
    </form>
  );
}
