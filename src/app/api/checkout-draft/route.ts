// Abandoned-checkout capture (Supabase `abandoned_checkouts`).
//   POST { email, fullName, phone, lines, coupon }   → save/update the draft for this email
//   POST { action: "recovered", email }               → the customer ordered (e.g. on WhatsApp)
//   GET  ?token=…                                     → the saved cart, to restore it from a reminder link
// Prices are recalculated on the server; nothing is trusted from the browser.
import { normalizeCoupon } from "@/lib/coupons";
import { cleanEmail, markCheckoutRecovered } from "@/lib/marketing";
import { sanitizeLines } from "@/lib/orders";
import { lineOptions, priceCart } from "@/lib/pricing";
import { DB_NOT_CONFIGURED, getSupabaseAdmin, serverError } from "@/lib/supabase-admin";

const clip = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "");

async function handlePOST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "bad_request" }, { status: 400 });
  }
  const email = cleanEmail(body.email);
  if (!email) return Response.json({ error: "invalid_email" }, { status: 400 });

  const db = getSupabaseAdmin();
  if (!db) return Response.json(DB_NOT_CONFIGURED, { status: 503 });

  if (body.action === "recovered") {
    await markCheckoutRecovered(db, email);
    return Response.json({ ok: true });
  }

  const lines = sanitizeLines(body.lines);
  const cart = priceCart(lines, { coupon: normalizeCoupon(body.coupon) });
  if (cart.lines.length === 0) return Response.json({ error: "empty_cart" }, { status: 400 });

  // Stored per line: what's needed to rebuild the cart, plus names for the email.
  const cartItems = cart.lines.map((l) => ({
    ...l.line,
    name: l.product.name,
    options: lineOptions(l.product, l.line),
  }));

  const now = new Date().toISOString();
  const fields = {
    full_name: clip(body.fullName, 120) || null,
    phone: clip(body.phone, 40) || null,
    cart_items: cartItems,
    total_amount: cart.total,
    coupon: cart.coupon ?? null,
    updated_at: now,
  };

  const { data: existing } = await db.from("abandoned_checkouts").select("id, status").eq("email", email).maybeSingle();
  if (!existing) {
    const { error } = await db.from("abandoned_checkouts").insert({ email, ...fields, status: "abandoned", reminder_sent: false });
    if (error) {
      console.error("[checkout-draft] insert failed", error.message);
      return Response.json({ error: "db_error" }, { status: 500 });
    }
  } else if (existing.status === "opted_out") {
    // Asked not to be reminded: keep the cart up to date, never switch reminders back on.
    await db.from("abandoned_checkouts").update(fields).eq("id", existing.id);
  } else {
    // A new checkout after a completed order starts a fresh reminder cycle.
    const restart = existing.status === "recovered" ? { status: "abandoned", reminder_sent: false, reminder_sent_at: null, created_at: now } : {};
    await db.from("abandoned_checkouts").update({ ...fields, ...restart }).eq("id", existing.id);
  }
  return Response.json({ ok: true });
}

async function handleGET(request: Request) {
  const token = new URL(request.url).searchParams.get("token") ?? "";
  if (!/^[a-f0-9]{16,64}$/i.test(token)) return Response.json({ error: "not_found" }, { status: 404 });
  const db = getSupabaseAdmin();
  if (!db) return Response.json(DB_NOT_CONFIGURED, { status: 503 });

  const { data } = await db
    .from("abandoned_checkouts")
    .select("email, full_name, phone, cart_items")
    .eq("token", token)
    .maybeSingle();
  if (!data) return Response.json({ error: "not_found" }, { status: 404 });
  return Response.json({
    lines: sanitizeLines(data.cart_items),
    email: data.email,
    fullName: data.full_name ?? "",
    phone: data.phone ?? "",
  });
}

export async function POST(request: Request): Promise<Response> {
  try {
    return await handlePOST(request);
  } catch (err) {
    return serverError("checkout-draft", err);
  }
}

export async function GET(request: Request): Promise<Response> {
  try {
    return await handleGET(request);
  } catch (err) {
    return serverError("checkout-draft", err);
  }
}
