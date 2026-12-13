"use client";

import { useId, useState } from "react";
import { setCoupon, useCoupon } from "@/lib/cart";
import { WELCOME_COUPON, normalizeCoupon } from "@/lib/coupons";

/**
 * Coupon entry for the cart and checkout summaries. The code is checked for
 * format here; the server confirms it (first order only) when the order is saved.
 */
export default function CouponField({ note }: { note?: string }) {
  const applied = useCoupon();
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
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

  function apply(e: React.FormEvent) {
    e.preventDefault();
    const code = normalizeCoupon(value);
    if (!code) {
      setError("הקוד לא תקין. בדקו את האיות ונסו שוב.");
      return;
    }
    setError("");
    setCoupon(code);
    setValue("");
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
          placeholder={`קוד קופון (למשל ${WELCOME_COUPON})`}
          autoComplete="off"
          autoCapitalize="characters"
          dir="ltr"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="min-w-0 flex-1 rounded-full border border-line bg-white px-4 py-2.5 text-end text-sm text-ink placeholder:text-stone-muted focus:border-copper/60 focus:outline-none focus:ring-2 focus:ring-copper/25"
        />
        <button
          type="submit"
          className="shrink-0 rounded-full border border-ink/20 bg-white px-4 py-2.5 text-sm text-ink hover:border-copper/60"
        >
          הפעלה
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
