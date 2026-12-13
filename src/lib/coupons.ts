// Coupon handling that is safe in the browser. The actual codes live only on
// the server (lib/coupons-server.ts), so they never appear in the site's code:
// the browser keeps a code only after the server has confirmed it.

/** Every valid coupon gives 10% off. */
export const COUPON_RATE = 0.1;
/** How the discount line reads in the cart, checkout and confirmation. */
export const COUPON_LABEL = "קופון הצטרפות · 10%";

/** Canonical form of whatever the shopper typed (format only, not validity). */
export function normalizeCouponInput(code: unknown): string | undefined {
  if (typeof code !== "string") return undefined;
  const c = code.trim().toUpperCase();
  return /^[A-Z0-9]{3,30}$/.test(c) ? c : undefined;
}

/**
 * Discount (₪, whole shekels) for an already-validated code. Pricing never
 * checks validity itself: the server passes only codes it has verified, and
 * the browser stores only codes the server confirmed.
 */
export function couponDiscount(code: string | undefined, subtotal: number): number {
  return code ? Math.round(subtotal * COUPON_RATE) : 0;
}
