// Conversion tracking helpers: each call goes to the Meta Pixel and to the
// Google tag (GA4 + Google Ads). Client-side only: every call is a no-op on the
// server, before the scripts load (e.g. an ad blocker) or off the live domain.
import * as gtag from "./gtag";

/** Pixel ID from the env, with a fallback so production works before the env var is set. */
export const FB_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || "29040538945575201";

const CURRENCY = "ILS";

type FbqFn = (command: "init" | "track" | "trackCustom", ...args: unknown[]) => void;

declare global {
  interface Window {
    fbq?: FbqFn;
  }
}

/** One item in a Meta `contents` array. */
export interface PixelContent {
  /** Product id — we use the product slug (same as the schema.org sku). */
  id: string;
  quantity: number;
  /** Price per unit in ILS, after offers. */
  item_price?: number;
}

type StandardEvent = "PageView" | "ViewContent" | "AddToCart" | "InitiateCheckout" | "Contact" | "Purchase";

const gaItems = (contents: PixelContent[]): gtag.GaItem[] =>
  contents.map((c) => ({ item_id: c.id, quantity: c.quantity, ...(c.item_price !== undefined && { price: c.item_price }) }));

function track(event: StandardEvent, params?: Record<string, unknown>, eventId?: string) {
  if (typeof window === "undefined" || typeof window.fbq !== "function") return;
  if (eventId) window.fbq("track", event, params ?? {}, { eventID: eventId });
  else if (params) window.fbq("track", event, params);
  else window.fbq("track", event);
}

const isLiveSite = () => /^(www\.)?cu29ritual\.com$/.test(window.location.hostname);

function newEventId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
  }
}

/**
 * Sends the server copy of an event (Meta Conversions API) with the pixel's
 * event ID, so Meta counts it once. Live site only, like the pixel. Uses a
 * beacon so it survives leaving the page (e.g. opening WhatsApp).
 */
function sendServerEvent(path: string, payload: Record<string, unknown>) {
  if (typeof window === "undefined" || !isLiveSite()) return;
  const body = JSON.stringify({ ...payload, sourceUrl: window.location.href });
  try {
    if (navigator.sendBeacon?.(path, new Blob([body], { type: "application/json" }))) return;
  } catch {
    // Fall back to fetch below.
  }
  fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
}

/** PageView — fired by the base script on load and by PixelRouteTracker on navigation. */
export function pageView() {
  track("PageView");
}

/** ViewContent — a product page was opened (or a different size was selected). */
export function viewContent(product: { id: string; name: string; value?: number }) {
  gtag.viewItem({ item_id: product.id, item_name: product.name, quantity: 1, price: product.value }, product.value);
  track("ViewContent", {
    content_name: product.name,
    content_ids: [product.id],
    content_type: "product",
    ...(product.value !== undefined && { value: product.value, currency: CURRENCY }),
  });
}

/** AddToCart — `value` is the exact total of what was added (ILS). */
export function addToCart({
  contents,
  value,
  name,
}: {
  contents: PixelContent[];
  value: number;
  name?: string;
}) {
  gtag.addToCart(gaItems(contents), value);
  track("AddToCart", {
    ...(name && { content_name: name }),
    content_ids: contents.map((c) => c.id),
    content_type: "product",
    contents,
    value,
    currency: CURRENCY,
  });
}

/**
 * InitiateCheckout — /checkout opened with items, or an order starts on WhatsApp.
 * Sent by the pixel and by the server (Conversions API) with one shared event ID.
 */
export function initiateCheckout({ contents, value }: { contents: PixelContent[]; value: number }) {
  gtag.beginCheckout(gaItems(contents), value);
  const eventId = newEventId();
  track(
    "InitiateCheckout",
    {
      content_ids: contents.map((c) => c.id),
      content_type: "product",
      contents,
      num_items: contents.reduce((n, c) => n + c.quantity, 0),
      value,
      currency: CURRENCY,
    },
    eventId,
  );
  sendServerEvent("/api/meta/initiate-checkout", { eventId, contents, value });
}

/** Contact — the user opens a WhatsApp conversation. `value` = cart total when there is one. */
export function contact(value?: number) {
  gtag.whatsappClick(value);
  track("Contact", value !== undefined && value > 0 ? { value, currency: CURRENCY } : undefined);
}

/**
 * Purchase, at most once per order in this browser (survives refresh and
 * re-renders). Call it from the order confirmation screen.
 */
export function purchaseOnce(order: { contents: PixelContent[]; value: number; orderId: string }, attempt = 0) {
  if (typeof window === "undefined") return;
  // After a payment redirect the page is brand new and the tracking scripts may
  // still be loading: wait for them briefly (up to ~6s) instead of losing the sale.
  if (typeof window.fbq !== "function" || typeof window.gtag !== "function") {
    const offLiveSite = !isLiveSite();
    if (!offLiveSite && attempt < 24) {
      window.setTimeout(() => purchaseOnce(order, attempt + 1), 250);
      return;
    }
    if (typeof window.fbq !== "function" && typeof window.gtag !== "function") return;
  }
  const key = `cu29-px-purchase-${order.orderId}`;
  try {
    if (window.localStorage.getItem(key)) return;
    window.localStorage.setItem(key, "1");
  } catch {
    // Storage blocked: the in-page guard in the caller still prevents repeats on this visit.
  }
  purchase(order);
}

/** Purchase — a payment was captured. `orderId` doubles as the event ID (deduplication). */
export function purchase({
  contents,
  value,
  orderId,
}: {
  contents: PixelContent[];
  value: number;
  orderId?: string;
}) {
  if (orderId) gtag.purchase({ orderId, value, items: gaItems(contents) });
  if (typeof window === "undefined" || typeof window.fbq !== "function") return;
  const params = {
    content_ids: contents.map((c) => c.id),
    content_type: "product",
    contents,
    num_items: contents.reduce((n, c) => n + c.quantity, 0),
    value,
    currency: CURRENCY,
  };
  if (orderId) window.fbq("track", "Purchase", params, { eventID: orderId });
  else window.fbq("track", "Purchase", params);
}
