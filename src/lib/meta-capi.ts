// Meta Conversions API (server-side events). Server-only: uses a secret token.
//
// Env (server-only, never NEXT_PUBLIC):
//   META_CAPI_ACCESS_TOKEN  token from Events Manager → dataset → Settings →
//                           Conversions API → "Generate access token"
//   META_CAPI_TEST_CODE     optional: a code from Events Manager → "Test events",
//                           to see server events there while testing
// Without the token every call is a no-op, so the site works the same.
//
// Every event shares an event_id with the browser pixel, so Meta counts it once
// (deduplication) even when the browser event is blocked by an ad blocker or iOS:
//   Purchase          event_id = the order number
//   InitiateCheckout  event_id = a random ID the browser generates and sends both ways
// Every event's user_data carries fbc and fbp (see browserContext and src/proxy.ts).
import { createHash } from "node:crypto";
import { cleanEnv } from "./env";
import { FB_PIXEL_ID } from "./fpixel";
import type { OrderRow } from "./orders";

const GRAPH_VERSION = "v23.0";
const SITE = "https://www.cu29ritual.com";

const sha256 = (v: string) => createHash("sha256").update(v).digest("hex");
const norm = (v: string | null | undefined) => (v ?? "").trim().toLowerCase();

/** Israeli phone → E.164 digits without "+": 050-123-4567 → 972501234567. */
function normPhone(raw: string | null | undefined): string {
  const digits = (raw ?? "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("972")) return digits;
  if (digits.startsWith("0")) return `972${digits.slice(1)}`;
  return digits;
}

function cookie(request: Request, name: string): string | undefined {
  const match = (request.headers.get("cookie") ?? "").match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return match ? decodeURIComponent(match[1]) : undefined;
}

/** fbclid from the request URL, or from the page that made the request (Referer). */
function fbclidFrom(request: Request): string | undefined {
  for (const url of [request.url, request.headers.get("referer")]) {
    if (!url) continue;
    try {
      const id = new URL(url).searchParams.get("fbclid")?.trim();
      if (id) return id;
    } catch {
      // Not a URL: try the next one.
    }
  }
  return undefined;
}

/**
 * Browser context for matching: IP, user agent, fbc and fbp. fbc comes from the
 * _fbc cookie, or is built from an fbclid in the URL/Referer when the cookie
 * is missing (format fb.1.<timestamp_ms>.<fbclid>).
 */
export function browserContext(request: Request) {
  const fbclid = fbclidFrom(request);
  return {
    client_ip_address: (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || undefined,
    client_user_agent: request.headers.get("user-agent") ?? undefined,
    fbp: cookie(request, "_fbp"),
    fbc: cookie(request, "_fbc") ?? (fbclid ? `fb.1.${Date.now()}.${fbclid}` : undefined),
  };
}

export type BrowserContext = ReturnType<typeof browserContext>;

type CapiResult = "sent" | "skipped" | "failed";

const compact = (o: Record<string, unknown>) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));

/** Posts one event to the dataset. Resolves to the outcome (never throws). */
async function sendEvent(event: {
  event_name: string;
  event_time: number;
  event_id: string;
  event_source_url: string;
  user_data: Record<string, unknown>;
  custom_data: Record<string, unknown>;
}): Promise<CapiResult> {
  const token = cleanEnv(process.env.META_CAPI_ACCESS_TOKEN);
  if (!token) return "skipped";

  const testCode = cleanEnv(process.env.META_CAPI_TEST_CODE);
  const body = {
    data: [{ ...event, action_source: "website", user_data: compact(event.user_data) }],
    ...(testCode && { test_event_code: testCode }),
  };

  try {
    const res = await fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/${FB_PIXEL_ID}/events?access_token=${encodeURIComponent(token)}`,
      { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), cache: "no-store" },
    );
    if (!res.ok) {
      console.error(`[meta-capi] ${event.event_name} rejected`, res.status, (await res.text()).slice(0, 300));
      return "failed";
    }
    return "sent";
  } catch (err) {
    console.error(`[meta-capi] ${event.event_name} failed`, err instanceof Error ? err.message : err);
    return "failed";
  }
}

/** Sends a Purchase for a paid order. */
export async function sendPurchase(order: OrderRow, browser: BrowserContext): Promise<CapiResult> {
  const items = Array.isArray(order.items) ? order.items : [];
  return sendEvent({
    event_name: "Purchase",
    event_time: Math.floor(new Date(order.paid_at ?? Date.now()).getTime() / 1000),
    event_id: order.order_number,
    event_source_url: `${SITE}/checkout`,
    user_data: {
      em: order.email ? [sha256(norm(order.email))] : undefined,
      ph: normPhone(order.phone) ? [sha256(normPhone(order.phone))] : undefined,
      fn: order.first_name ? [sha256(norm(order.first_name))] : undefined,
      ln: order.last_name ? [sha256(norm(order.last_name))] : undefined,
      ct: order.city ? [sha256(norm(order.city).replace(/\s+/g, ""))] : undefined,
      country: [sha256("il")],
      external_id: [sha256(order.order_number)],
      ...browser,
    },
    custom_data: {
      currency: "ILS",
      value: Number(order.total),
      order_id: order.order_number,
      content_type: "product",
      content_ids: items.map((i) => i.slug),
      contents: items.map((i) => ({ id: i.slug, quantity: i.quantity, item_price: i.unitPrice })),
      num_items: items.reduce((n, i) => n + i.quantity, 0),
    },
  });
}

export interface CheckoutContent {
  id: string;
  quantity: number;
  item_price?: number;
}

/** Sends an InitiateCheckout; `eventId` is the one the browser pixel used. */
export async function sendInitiateCheckout(
  event: { eventId: string; contents: CheckoutContent[]; value: number; sourceUrl: string },
  browser: BrowserContext,
): Promise<CapiResult> {
  return sendEvent({
    event_name: "InitiateCheckout",
    event_time: Math.floor(Date.now() / 1000),
    event_id: event.eventId,
    event_source_url: event.sourceUrl,
    user_data: { country: [sha256("il")], ...browser },
    custom_data: {
      currency: "ILS",
      value: event.value,
      content_type: "product",
      content_ids: event.contents.map((c) => c.id),
      contents: event.contents,
      num_items: event.contents.reduce((n, c) => n + c.quantity, 0),
    },
  });
}
