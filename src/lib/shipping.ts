// Single source of truth for shipping rules (matches section 3 of the terms).

/** Shipping fee (₪) for an order without a bottle. */
export const SHIPPING_FEE = 25;

/** Maximum delivery time, in business days. */
export const DELIVERY_BUSINESS_DAYS = 7;
/** Delivery window shown to customers (matches the terms). */
export const DELIVERY_TIME = "3–7 ימי עסקים";

/** Exchange window, in business days from delivery. */
export const EXCHANGE_BUSINESS_DAYS = 14;

/** Every order with at least one bottle ships free; otherwise the flat fee. */
export function shippingFor(bottleCount: number): number {
  return bottleCount > 0 ? 0 : SHIPPING_FEE;
}
