// Value-anchoring & upsell offers — the single place to change these numbers.

/** Slugs of the two accessory products. */
export const SLEEVE_SLUG = "cu29-cooling-sleeve";
export const RING_SLUG = "silicone-carry-ring";

/** Standalone prices (₪). */
export const SLEEVE_PRICE = 49;
export const RING_PRICE = 19;

/** Every bottle includes one silicone ring for free (shown as worth ₪19). */
export const FREE_RING_VALUE = RING_PRICE;

/** Order bump on the bottle page: a size-matched sleeve at this price (₪). */
export const SLEEVE_BUMP_PRICE = 29;

/** Buying this many bottles (or more) adds one cooling sleeve as a gift. */
export const GIFT_SLEEVE_MIN_BOTTLES = 2;

/** Label of the order discount line (the RITUAL10 newsletter coupon). */
export { COUPON_LABEL as ORDER_DISCOUNT_LABEL } from "./coupons";
