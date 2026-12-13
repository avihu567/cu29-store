// Meta Conversions API (server-side events). Server-only: uses a secret token.
//
// Env (server-only, never NEXT_PUBLIC):
//   META_CAPI_ACCESS_TOKEN  token from Events Manager → dataset → Settings →
//                           Conversions API → "Generate access token"
//   META_CAPI_TEST_CODE     optional: a code from Events Manager → "Test events",
//                           to see server events there while testing
// Without the token every call is a no-op, so the site works the same.
//
// Purchase is sent from the server once a payment is confirmed (PayPal or HYP),
// with event_id = the order number, the same ID the browser pixel uses, so
// Meta counts the sale once (deduplication) even when the browser event is
// blocked by an ad blocker or iOS.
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

/** Browser context for matching: IP, user agent and the pixel's _fbp/_fbc cookies. */
export function browserContext(request: Request) {
  return {
    client_ip_address: (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || undefined,
    client_user_agent: request.headers.get("user-agent") ?? undefined,
    fbp: cookie(request, "_fbp"),
    fbc: cookie(request, "_fbc"),
  };
}

export type BrowserContext = ReturnType<typeof browserContext>;

/** Sends a Purchase for a paid order. Resolves to the outcome (never throws). */
export async function sendPurchase(order: OrderRow, browser: BrowserContext): Promise<"sent" | "skipped" | "failed"> {
  const token = cleanEnv(process.env.META_CAPI_ACCESS_TOKEN);
  if (!token) return "skipped";

  const items = Array.isArray(order.items) ? order.items : [];
  const userData: Record<string, unknown> = {
    em: order.email ? [sha256(norm(order.email))] : undefined,
    ph: normPhone(order.phone) ? [sha256(normPhone(order.phone))] : undefined,
    fn: order.first_name ? [sha256(norm(order.first_name))] : undefined,
    ln: order.last_name ? [sha256(norm(order.last_name))] : undefined,
    ct: order.city ? [sha256(norm(order.city).replace(/\s+/g, ""))] : undefined,
    country: [sha256("il")],
    external_id: [sha256(order.order_number)],
    ...browser,
  };

  const body = {
    data: [
      {
        event_name: "Purchase",
        event_time: Math.floor(new Date(order.paid_at ?? Date.now()).getTime() / 1000),
        event_id: order.order_number,
        action_source: "website",
        event_source_url: `${SITE}/checkout`,
        user_data: Object.fromEntries(Object.entries(userData).filter(([, v]) => v !== undefined)),
        custom_data: {
          currency: "ILS",
          value: Number(order.total),
          order_id: order.order_number,
          content_type: "product",
          content_ids: items.map((i) => i.slug),
          contents: items.map((i) => ({ id: i.slug, quantity: i.quantity, item_price: i.unitPrice })),
          num_items: items.reduce((n, i) => n + i.quantity, 0),
        },
      },
    ],
    ...(cleanEnv(process.env.META_CAPI_TEST_CODE) && { test_event_code: cleanEnv(process.env.META_CAPI_TEST_CODE) }),
  };

  try {
    const res = await fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/${FB_PIXEL_ID}/events?access_token=${encodeURIComponent(token)}`,
      { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), cache: "no-store" },
    );
    if (!res.ok) {
      console.error("[meta-capi] Purchase rejected", res.status, (await res.text()).slice(0, 300));
      return "failed";
    }
    return "sent";
  } catch (err) {
    console.error("[meta-capi] Purchase failed", err instanceof Error ? err.message : err);
    return "failed";
  }
}
