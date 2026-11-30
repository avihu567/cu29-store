import type { PricedCart } from "@/lib/pricing";
import { formatPrice } from "@/lib/products";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/shipping";

/** Free-shipping progress (₪250). Used in the cart and the mini-cart. */
export default function ShippingProgress({ cart, showTiers = true }: { cart: PricedCart; showTiers?: boolean }) {
  const progress = Math.min(100, (cart.subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const freeShipping = cart.toFreeShipping === 0;

  return (
    <div className="space-y-3">
      <p className="text-sm text-copper-dark">
        {freeShipping ? "✓ המשלוח חינם" : `נותרו לך ${formatPrice(cart.toFreeShipping)} למשלוח חינם`}
      </p>
      <div
        className="h-2 rounded-full bg-sand"
        role="progressbar"
        aria-label="התקדמות למשלוח חינם"
        aria-valuemin={0}
        aria-valuemax={FREE_SHIPPING_THRESHOLD}
        aria-valuenow={Math.min(cart.subtotal, FREE_SHIPPING_THRESHOLD)}
      >
        <div className="h-full rounded-full bg-copper transition-all duration-500" style={{ width: `${progress}%` }} />
      </div>
      {showTiers && (
        <p className={`text-xs ${freeShipping ? "text-copper-deep" : "text-stone"}`}>
          {freeShipping ? "✓ " : ""}משלוח חינם בקנייה מעל {formatPrice(FREE_SHIPPING_THRESHOLD)}
        </p>
      )}
    </div>
  );
}
