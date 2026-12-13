// Coupon codes. Client-safe. The server re-checks every code before it is
// charged (see lib/order-draft.ts): RITUAL10 is for a customer's first order.

/** Newsletter welcome code: 10% off the first order. */
export const WELCOME_COUPON = "RITUAL10";
export const WELCOME_COUPON_RATE = 0.1;
/** How the discount line reads everywhere (cart, checkout, emails). */
export const COUPON_LABEL = `קופון ${WELCOME_COUPON} · 10%`;

/** A recognised code in canonical form, or undefined. */
export function normalizeCoupon(code: unknown): string | undefined {
  if (typeof code !== "string") return undefined;
  const c = code.trim().toUpperCase();
  return c === WELCOME_COUPON ? c : undefined;
}

/** Discount (₪, whole shekels) a valid code gives on a subtotal. */
export function couponDiscount(code: string | undefined, subtotal: number): number {
  return code === WELCOME_COUPON ? Math.round(subtotal * WELCOME_COUPON_RATE) : 0;
}
