import { GIFT_SLEEVE_MIN_BOTTLES } from "@/lib/offers";
import type { PricedCart } from "@/lib/pricing";

/**
 * Offer progress for the cart and the mini-cart: free shipping comes with any
 * bottle, and a second bottle adds a free cooling sleeve.
 */
export default function ShippingProgress({ cart, showTiers = true }: { cart: PricedCart; showTiers?: boolean }) {
  const steps = GIFT_SLEEVE_MIN_BOTTLES;
  const progress = Math.min(100, (cart.bottleCount / steps) * 100);
  const message = !cart.freeShipping
    ? "הוסיפו בקבוק וקבלו משלוח חינם"
    : !cart.giftSleeveUnlocked
      ? `✓ משלוח חינם · הוסיפו עוד ${cart.bottlesToGiftSleeve === 1 ? "בקבוק אחד" : `${cart.bottlesToGiftSleeve} בקבוקים`} וקבלו שרוול קירור במתנה`
      : "✓ משלוח חינם ושרוול קירור במתנה!";

  return (
    <div className="space-y-3">
      <p className="text-sm text-copper-dark">{message}</p>
      <div
        className="h-2 rounded-full bg-sand"
        role="progressbar"
        aria-label="התקדמות להטבות: משלוח חינם ושרוול קירור במתנה"
        aria-valuemin={0}
        aria-valuemax={steps}
        aria-valuenow={Math.min(cart.bottleCount, steps)}
      >
        <div className="h-full rounded-full bg-copper transition-all duration-500" style={{ width: `${progress}%` }} />
      </div>
      {showTiers && (
        <ul className="grid grid-cols-2 gap-2 text-xs">
          <li className={cart.freeShipping ? "text-copper-deep" : "text-stone"}>
            {cart.freeShipping ? "✓ " : ""}משלוח חינם בכל קניית בקבוק
          </li>
          <li className={`text-end ${cart.giftSleeveUnlocked ? "text-copper-deep" : "text-stone"}`}>
            {cart.giftSleeveUnlocked ? "✓ " : ""}שרוול קירור במתנה בקניית {steps} בקבוקים
          </li>
        </ul>
      )}
    </div>
  );
}
