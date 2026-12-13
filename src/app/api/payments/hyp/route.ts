// POST /api/payments/hyp — starts a HYP credit-card payment for an order that
// the checkout already saved (POST /api/orders). The amount and order number
// come from the database row (priced on the server), never from the browser.
//   body: { orderId, token, marketingOptIn }
//   → { url } of HYP's secure payment page to redirect to.
// After paying, HYP sends the customer to /api/payments/hyp/return (set in the
// HYP portal as the "successful transaction" address), which verifies it.
import { createHash, timingSafeEqual } from "node:crypto";
import { createHypPaymentUrl, getHypConfig } from "@/lib/payments/hyp";
import { DB_NOT_CONFIGURED, getSupabaseAdmin, serverError } from "@/lib/supabase-admin";

interface HypStartBody {
  orderId?: string;
  token?: string;
  marketingOptIn?: boolean;
}

const UUID = /^[0-9a-f-]{36}$/i;
const sameToken = (a: string, b: string) =>
  timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());
const json = (body: unknown, status = 200) => Response.json(body, { status });

async function handlePOST(request: Request) {
  const cfg = getHypConfig();
  if (!cfg) return json({ error: "not_configured" }, 503);
  const db = getSupabaseAdmin();
  if (!db) return json(DB_NOT_CONFIGURED, 503);

  let body: HypStartBody;
  try {
    body = (await request.json()) as HypStartBody;
  } catch {
    return json({ error: "bad_request" }, 400);
  }
  if (typeof body.orderId !== "string" || !UUID.test(body.orderId) || typeof body.token !== "string") {
    return json({ error: "not_found" }, 404);
  }

  const { data: order } = await db
    .from("orders")
    .select("id, order_number, status, total, first_name, last_name, email, phone, city, address, access_token")
    .eq("id", body.orderId)
    .maybeSingle();
  if (!order || !sameToken(body.token, order.access_token)) return json({ error: "not_found" }, 404);
  if (order.status !== "pending_payment") return json({ error: "already_paid" }, 409);

  if (typeof body.marketingOptIn === "boolean") {
    await db.from("orders").update({ marketing_opt_in: body.marketingOptIn }).eq("id", order.id);
  }

  try {
    const url = await createHypPaymentUrl(cfg, {
      amount: Number(order.total),
      orderRef: order.order_number,
      info: `CU29 ${order.order_number}`,
      firstName: order.first_name,
      lastName: order.last_name,
      email: order.email,
      phone: String(order.phone).replace(/\D/g, ""),
      city: order.city,
      street: order.address,
    });
    return json({ url });
  } catch (err) {
    console.error("[hyp] sign failed", err);
    return json({ error: "hyp_failed" }, 502);
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    return await handlePOST(request);
  } catch (err) {
    return serverError("payments/hyp", err);
  }
}
