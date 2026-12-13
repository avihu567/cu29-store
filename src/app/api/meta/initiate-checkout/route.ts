// Server copy of the browser's InitiateCheckout (Meta Conversions API), sent with
// the same event_id so Meta deduplicates the two. Called from fpixel.initiateCheckout.
import { after } from "next/server";
import { browserContext, sendInitiateCheckout, type CheckoutContent } from "@/lib/meta-capi";

const SITE_URL = /^https:\/\/(www\.)?cu29ritual\.com(\/|$)/;

function parseContents(raw: unknown): CheckoutContent[] | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 20) return null;
  const out: CheckoutContent[] = [];
  for (const c of raw) {
    if (!c || typeof c !== "object") return null;
    const { id, quantity, item_price } = c as Record<string, unknown>;
    if (typeof id !== "string" || !/^[\w-]{1,80}$/.test(id)) return null;
    if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) return null;
    const price = typeof item_price === "number" && item_price >= 0 && item_price < 100_000 ? item_price : undefined;
    out.push({ id, quantity, ...(price !== undefined && { item_price: price }) });
  }
  return out;
}

export async function POST(request: Request): Promise<Response> {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return new Response(null, { status: 400 });
  }

  const eventId = typeof body.eventId === "string" && /^[\w-]{8,64}$/.test(body.eventId) ? body.eventId : null;
  const contents = parseContents(body.contents);
  const value = typeof body.value === "number" && body.value >= 0 && body.value < 100_000 ? body.value : null;
  const sourceUrl = typeof body.sourceUrl === "string" && SITE_URL.test(body.sourceUrl) ? body.sourceUrl : null;
  if (!eventId || !contents || value === null || !sourceUrl) return new Response(null, { status: 400 });

  const ctx = browserContext(request);
  after(() => sendInitiateCheckout({ eventId, contents, value, sourceUrl }, ctx).then((r) => console.log("[meta-capi] InitiateCheckout", r)));
  return new Response(null, { status: 204 });
}
