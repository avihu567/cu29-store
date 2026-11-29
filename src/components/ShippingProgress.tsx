import { GIFT_SLEEVE_THRESHOLD } from "@/lib/offers";
import type { PricedCart } from "@/lib/pricing";
import { formatPrice } from "@/lib/products";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/shipping";

/** Two-tier progress: free shipping (₪250) → free sleeve (₪310). Used in the cart and the mini-cart. */
export default function ShippingProgress({ cart, showTiers = true }: { cart: PricedCart; showTiers?: boolean }) {
  const progress = Math.min(100, (cart.subtotal / GIFT_SLEEVE_THRESHOLD) * 100);
  const tier1At = (FREE_SHIPPING_THRESHOLD / GIFT_SLEEVE_THRESHOLD) * 100;
  const freeShipping = cart.toFreeShipping === 0;

  return (
    <div className="space-y-3">
      <p className="text-sm text-copper-dark">
        {!freeShipping
          ? `נותרו לך ${formatPrice(cart.toFreeShipping)} למשלוח חינם`
          : !cart.giftSleeveUnlocked
            ? `✓ משלוח חינם · נותרו לך ${formatPrice(cart.toGiftSleeve)} לשרוול קירור במתנה`
            : "✓ משלוח חינם ושרוול קירור במתנה!"}
      </p>
      <div
        className="relative h-2 rounded-full bg-sand"
        role="progressbar"
        aria-label="התקדמות להטבות: משלוח חינם ושרוול קירור במתנה"
        aria-valuemin={0}
        aria-valuemax={GIFT_SLEEVE_THRESHOLD}
        aria-valuenow={Math.min(cart.subtotal, GIFT_SLEEVE_THRESHOLD)}
      >
        <div className="h-full rounded-full bg-copper transition-all duration-500" style={{ width: `${progress}%` }} />
        <span
          className={`absolute top-1/2 h-3.5 w-3.5 -translate-y-1/2 translate-x-1/2 rounded-full border-2 border-cream ${freeShipping ? "bg-copper" : "bg-stone-muted"}`}
          style={{ insetInlineStart: `${tier1At}%` }}
          aria-hidden="true"
        />
      </div>
      {showTiers && (
        <ul className="grid grid-cols-2 gap-2 text-xs">
          <li className={freeShipping ? "text-copper-deep" : "text-stone"}>
            {freeShipping ? "✓ " : ""}משלוח חינם בקנייה מעל {FREE_SHIPPING_THRESHOLD} ₪
          </li>
          <li className={`text-end ${cart.giftSleeveUnlocked ? "text-copper-deep" : "text-stone"}`}>
            {cart.giftSleeveUnlocked ? "✓ " : ""}שרוול קירור במתנה בקנייה מעל {GIFT_SLEEVE_THRESHOLD} ₪
          </li>
        </ul>
      )}
    </div>
  );
}
