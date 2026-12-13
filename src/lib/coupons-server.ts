// Server-only: the coupon codes themselves. Never import this from a client
// component, so the codes stay out of the browser bundle.
import "server-only";
import { normalizeCouponInput } from "./coupons";

/** Newsletter welcome code: 10% off the first order (sent only in the welcome email). */
export const WELCOME_COUPON = "RITUAL10";

/** The canonical code if it's a real coupon, else undefined. */
export function knownCoupon(code: unknown): string | undefined {
  const c = normalizeCouponInput(code);
  return c === WELCOME_COUPON ? c : undefined;
}
