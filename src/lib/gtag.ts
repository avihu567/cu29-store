// Google tag helpers (GA4 + Google Ads). Client-side only: every call is a
// no-op on the server, before the tag loads, or off the live domain.

/** GA4 measurement ID (public). */
export const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID || "G-S2YF7TRXW5";
/** Google Ads account tag (public). */
export const GOOGLE_ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || "AW-18632594938";
/** Google Ads "רכישה" conversion label (public). */
export const GOOGLE_ADS_PURCHASE_LABEL = process.env.NEXT_PUBLIC_GOOGLE_ADS_PURCHASE_LABEL || "xhkqCOKuv8sdEPqr27RF";

const CURRENCY = "ILS";

type GtagFn = (command: "js" | "config" | "event" | "set" | "consent", ...args: unknown[]) => void;

declare global {
  interface Window {
    gtag?: GtagFn;
  }
}

/** One GA4 ecommerce item. */
export interface GaItem {
  item_id: string;
  item_name?: string;
  quantity: number;
  price?: number;
}

function event(name: string, params: Record<string, unknown>) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("event", name, params);
}

export function viewItem(item: GaItem, value?: number) {
  event("view_item", { currency: CURRENCY, ...(value !== undefined && { value }), items: [item] });
}

export function addToCart(items: GaItem[], value: number) {
  event("add_to_cart", { currency: CURRENCY, value, items });
}

export function beginCheckout(items: GaItem[], value: number) {
  event("begin_checkout", { currency: CURRENCY, value, items });
}

/** Opened a WhatsApp chat (order or question). */
export function whatsappClick(value?: number) {
  event("whatsapp_click", value ? { currency: CURRENCY, value } : {});
}

/** GA4 purchase + the Google Ads "רכישה" conversion, both keyed by the order number. */
export function purchase(order: { orderId: string; value: number; items: GaItem[] }) {
  event("purchase", { transaction_id: order.orderId, currency: CURRENCY, value: order.value, items: order.items });
  event("conversion", {
    send_to: `${GOOGLE_ADS_ID}/${GOOGLE_ADS_PURCHASE_LABEL}`,
    value: order.value,
    currency: CURRENCY,
    transaction_id: order.orderId,
  });
}
