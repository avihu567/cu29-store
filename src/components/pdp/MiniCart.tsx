"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useCart, useCoupon } from "@/lib/cart";
import { useCloseDialogOnLeave } from "@/lib/use-close-dialog-on-leave";
import { lineOptions, priceCart, type PricedCart } from "@/lib/pricing";
import { formatPrice } from "@/lib/products";
import { lineImage } from "@/lib/variant-images";
import ProductImage from "../ProductImage";
import ShippingProgress from "../ShippingProgress";

/**
 * Add-to-cart confirmation: a bottom sheet on mobile, a centered card on
 * larger screens. Native <dialog> gives focus trapping, Esc to close, and the
 * top layer (above the WhatsApp and accessibility buttons).
 */
export default function MiniCart({
  open,
  added,
  onClose,
}: {
  open: boolean;
  /** What was just added (priced like the cart). */
  added: PricedCart;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const cart = priceCart(useCart(), { coupon: useCoupon() });

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  useCloseDialogOnLeave(ref);

  /** Close the modal right away, before any navigation starts. */
  function closeNow() {
    ref.current?.close();
    onClose();
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby="mini-cart-title"
      onClose={onClose}
      // A click on the backdrop lands on the dialog element itself.
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[85svh] w-full max-w-none overflow-y-auto rounded-t-[1.75rem] bg-white p-0 text-ink shadow-[var(--shadow-lift)] backdrop:bg-ink/40 sm:inset-0 sm:m-auto sm:h-fit sm:max-w-md sm:rounded-[1.75rem]"
    >
      <div className="space-y-5 px-5 pb-6 pt-5 sm:px-7 sm:pb-7">
        <div className="flex items-center justify-between gap-4">
          <h2 id="mini-cart-title" className="flex items-center gap-2.5 text-2xl text-ink">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-action text-sm text-ivory" aria-hidden="true">
              ✓
            </span>
            נוסף לסל
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="סגירה"
            className="flex h-10 w-10 items-center justify-center rounded-full text-2xl font-light text-stone hover:bg-paper hover:text-ink"
          >
            ×
          </button>
        </div>

        <ul className="divide-y divide-hairline">
          {added.lines.map(({ line, product, total, regularTotal, freeRing }) => {
            const options = lineOptions(product, line);
            return (
              <li key={`${line.slug}|${line.size ?? ""}|${line.color ?? ""}|${line.offer ?? ""}`} className="flex items-center gap-4 py-3">
                <span className="relative aspect-square w-16 shrink-0 overflow-hidden rounded-2xl bg-white ring-1 ring-line/60">
                  <ProductImage
                    src={lineImage(product, line)}
                    art={product.art}
                    alt=""
                    sizes="64px"
                    padded={false}
                    artClassName="h-full w-auto p-2"
                  />
                </span>
                <span className="min-w-0 flex-1 text-sm">
                  <span className="block text-ink">
                    {product.name}
                    {line.quantity > 1 && ` × ${line.quantity}`}
                  </span>
                  {options.length > 0 && <span className="block text-stone">{options.join(" · ")}</span>}
                  {freeRing && <span className="block text-copper-deep">🎁 טבעת נשיאה · {freeRing} – חינם</span>}
                </span>
                <span className="text-sm text-ink">
                  {formatPrice(total)}
                  {regularTotal > total && <s className="block text-xs text-stone">{formatPrice(regularTotal)}</s>}
                </span>
              </li>
            );
          })}
        </ul>

        <div className="space-y-4 rounded-2xl bg-paper px-4 py-4">
          <div className="flex justify-between text-sm">
            <span className="text-stone">סכום ביניים בסל</span>
            <span className="text-ink">{formatPrice(cart.subtotal)}</span>
          </div>
          <ShippingProgress cart={cart} showTiers={false} />
        </div>

        <div className="space-y-2.5">
          <Link
            href="/cart"
            // Runs before the navigation: a modal left open on the hidden product page blocks /cart.
            onClick={closeNow}
            className="btn-copper flex w-full items-center justify-center rounded-full px-6 py-4 text-sm tracking-[0.06em]"
          >
            לסל ולתשלום
          </Link>
          <button
            type="button"
            onClick={closeNow}
            className="flex w-full items-center justify-center rounded-full border border-line px-6 py-3.5 text-sm text-ink hover:border-copper/60"
          >
            המשך קנייה
          </button>
        </div>
      </div>
    </dialog>
  );
}
