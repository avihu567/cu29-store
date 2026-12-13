// POST /api/subscribe — newsletter signup (footer form + popup).
//   body: { email, source?: "footer" | "popup", website? (honeypot) }
// Saves the subscriber (Supabase `subscribers`) and sends the welcome email
// with the welcome code. Signing up again after unsubscribing re-subscribes.
import { after } from "next/server";
import { WELCOME_COUPON } from "@/lib/coupons-server";
import { sendMarketingEmail } from "@/lib/email/send-marketing";
import { welcomeEmail } from "@/lib/email/templates";
import { cleanEmail, unsubscribeUrl } from "@/lib/marketing";
import { DB_NOT_CONFIGURED, getSupabaseAdmin, serverError } from "@/lib/supabase-admin";

const SOURCES = new Set(["footer", "popup"]);

async function handlePOST(request: Request) {
  let body: { email?: unknown; source?: unknown; website?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "bad_request" }, { status: 400 });
  }
  // Honeypot: bots fill every field. Pretend success, store nothing.
  if (typeof body.website === "string" && body.website.trim()) return Response.json({ ok: true });

  const email = cleanEmail(body.email);
  if (!email) return Response.json({ error: "invalid_email" }, { status: 400 });
  const source = typeof body.source === "string" && SOURCES.has(body.source) ? body.source : "footer";

  const db = getSupabaseAdmin();
  if (!db) return Response.json(DB_NOT_CONFIGURED, { status: 503 });

  const { data: existing } = await db.from("subscribers").select("id, status, token").eq("email", email).maybeSingle();
  // Already on the list: the code is still theirs (it's in their welcome email).
  if (existing?.status === "subscribed") return Response.json({ ok: true, already: true, coupon: WELCOME_COUPON });

  const now = new Date().toISOString();
  const { data, error } = existing
    ? await db
        .from("subscribers")
        .update({ status: "subscribed", source, consent_at: now, unsubscribed_at: null, updated_at: now })
        .eq("id", existing.id)
        .select("id, token")
        .single()
    : await db.from("subscribers").insert({ email, source, consent_at: now }).select("id, token").single();
  if (error || !data) {
    console.error("[subscribe] save failed", error?.message);
    return Response.json({ error: "db_error" }, { status: 500 });
  }

  const link = unsubscribeUrl(data.token);
  const mail = welcomeEmail({ couponCode: WELCOME_COUPON, unsubscribeUrl: link });
  after(async () => {
    const result = await sendMarketingEmail({ to: email, ...mail, unsubscribeUrl: link });
    if (result === "sent") {
      await db.from("subscribers").update({ welcome_sent_at: new Date().toISOString() }).eq("id", data.id);
    }
    console.log("[subscribe] welcome email", result);
  });

  return Response.json({ ok: true, coupon: WELCOME_COUPON });
}

export async function POST(request: Request): Promise<Response> {
  try {
    return await handlePOST(request);
  } catch (err) {
    return serverError("subscribe", err);
  }
}
