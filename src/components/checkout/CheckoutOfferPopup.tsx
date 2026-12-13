"use client";

import { useEffect, useRef } from "react";
import type { PricedCart } from "@/lib/pricing";
import { formatPrice } from "@/lib/products";

const SEEN_KEY = "cu29-checkout-offer-seen";

/**
 * Shown once per visit when the customer reaches checkout: the automatic 10%
 * discount (already in the order summary) and free shipping on any bottle.
 * Native <dialog>: focus trap, Esc to close, above the floating buttons.
 */
export default function CheckoutOfferPopup({ cart }: { cart: PricedCart }) {
  const ref = useRef<HTMLDialogElement>(null);
  const hasItems = cart.lines.length > 0;

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !hasItems || dialog.open) return;
    try {
      if (window.sessionStorage.getItem(SEEN_KEY)) return;
    } catch {
      // Storage blocked: show it anyway (once per page load).
    }
    const timer = window.setTimeout(() => {
      if (dialog.open) return;
      dialog.showModal();
      // Remembered only once actually shown, so a re-run before the timer fires can't skip it.
      try {
        window.sessionStorage.setItem(SEEN_KEY, "1");
      } catch {
        // ignore
      }
    }, 400);
    return () => window.clearTimeout(timer);
  }, [hasItems]);

  const close = () => ref.current?.close();

  return (
    <dialog
      ref={ref}
      aria-labelledby="checkout-offer-title"
      onClick={(e) => e.target === e.currentTarget && close()}
      className="m-auto w-[min(92vw,26rem)] overflow-hidden rounded-[1.75rem] bg-white p-0 text-ink shadow-[var(--shadow-lift)] backdrop:bg-ink/45"
    >
      <div className="relative bg-action px-6 pb-7 pt-8 text-center text-ivory">
        <button
          type="button"
          onClick={close}
          aria-label="סגירה"
          className="absolute end-3 top-3 flex h-9 w-9 items-center justify-center rounded-full text-2xl font-light text-ivory/80 hover:bg-ivory/10 hover:text-ivory"
        >
          ×
        </button>
        <p className="text-sm tracking-[0.2em] text-ivory/75">מתנה לקראת התשלום</p>
        <h2 id="checkout-offer-title" className="mt-2 text-5xl text-ivory">
          10% הנחה
        </h2>
        <p className="mt-2 text-[15px] text-ivory/90">על כל ההזמנה – כבר חושבה אוטומטית</p>
      </div>
      <div className="space-y-4 px-6 py-6 text-center">
        <ul className="space-y-2 text-[15px] leading-7">
          {cart.discount > 0 && (
            <li>
              חסכתם <strong className="font-medium text-copper-deep">{formatPrice(cart.discount)}</strong> בהזמנה הזו
            </li>
          )}
          <li>🚚 משלוח חינם בכל קניית בקבוק</li>
        </ul>
        <button
          type="button"
          onClick={close}
          className="btn-copper flex w-full items-center justify-center rounded-full px-6 py-4 text-sm tracking-[0.06em]"
        >
          להמשך התשלום
        </button>
      </div>
    </dialog>
  );
}
