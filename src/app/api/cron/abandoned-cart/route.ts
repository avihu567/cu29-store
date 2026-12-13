// GET /api/cron/abandoned-cart — hourly abandoned-cart reminders.
// Called by the GitHub Actions schedule (.github/workflows/abandoned-cart.yml)
// with "Authorization: Bearer <CRON_SECRET>". Sends one branded reminder to each
// checkout that was left more than 1 hour ago (and less than 7 days ago),
// skips anyone who has since ordered, and never reminds the same cart twice.
import { createHash, timingSafeEqual } from "node:crypto";
import { cleanEnv } from "@/lib/env";
import { sendMarketingEmail } from "@/lib/email/send-marketing";
import { cartReminderEmail, type CartReminderItem } from "@/lib/email/templates";
import { restoreUrl, unsubscribeUrl } from "@/lib/marketing";
import { DB_NOT_CONFIGURED, getSupabaseAdmin, serverError } from "@/lib/supabase-admin";

const HOUR = 60 * 60 * 1000;
const BATCH = 50;
const BOUGHT = ["paid", "payment_review", "shipped", "delivered"];

function authorized(request: Request): boolean {
  const secret = cleanEnv(process.env.CRON_SECRET);
  if (!secret) return false;
  const given = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  const a = createHash("sha256").update(given).digest();
  const b = createHash("sha256").update(secret).digest();
  return timingSafeEqual(a, b);
}

async function handleGET(request: Request) {
  if (!authorized(request)) return Response.json({ error: "unauthorized" }, { status: 401 });
  const db = getSupabaseAdmin();
  if (!db) return Response.json(DB_NOT_CONFIGURED, { status: 503 });

  const now = Date.now();
  const { data: drafts, error } = await db
    .from("abandoned_checkouts")
    .select("id, email, full_name, cart_items, total_amount, token, created_at")
    .eq("status", "abandoned")
    .eq("reminder_sent", false)
    .lt("updated_at", new Date(now - HOUR).toISOString())
    .gt("updated_at", new Date(now - 7 * 24 * HOUR).toISOString())
    .order("updated_at", { ascending: true })
    .limit(BATCH);
  if (error) {
    console.error("[cron/abandoned-cart] query failed", error.message);
    return Response.json({ error: "db_error" }, { status: 500 });
  }

  const result = { checked: drafts?.length ?? 0, sent: 0, recovered: 0, failed: 0 };
  for (const d of drafts ?? []) {
    // Ordered since (on any channel that saves an order)? Then it's recovered, not abandoned.
    const { count } = await db
      .from("orders")
      .select("id", { count: "exact", head: true })
      .ilike("email", d.email.replace(/[\\%_]/g, (c: string) => `\\${c}`))
      .in("status", BOUGHT)
      .gte("created_at", d.created_at);
    if ((count ?? 0) > 0) {
      await db.from("abandoned_checkouts").update({ status: "recovered", updated_at: new Date().toISOString() }).eq("id", d.id);
      result.recovered++;
      continue;
    }

    const items: CartReminderItem[] = (Array.isArray(d.cart_items) ? d.cart_items : []).map(
      (i: { name?: string; quantity?: number; options?: string[] }) => ({
        name: String(i.name ?? ""),
        quantity: Number(i.quantity ?? 1),
        options: Array.isArray(i.options) ? i.options : [],
      }),
    );
    const optOut = unsubscribeUrl(d.token);
    const mail = cartReminderEmail({
      firstName: String(d.full_name ?? "").split(" ")[0] ?? "",
      items,
      total: Number(d.total_amount),
      restoreUrl: restoreUrl(d.token),
      unsubscribeUrl: optOut,
    });
    const sent = await sendMarketingEmail({ to: d.email, ...mail, unsubscribeUrl: optOut });
    if (sent === "sent") {
      await db
        .from("abandoned_checkouts")
        .update({ reminder_sent: true, reminder_sent_at: new Date().toISOString() })
        .eq("id", d.id);
      result.sent++;
    } else {
      result.failed++;
    }
  }

  console.log("[cron/abandoned-cart]", result);
  return Response.json(result);
}

export async function GET(request: Request): Promise<Response> {
  try {
    return await handleGET(request);
  } catch (err) {
    return serverError("cron/abandoned-cart", err);
  }
}
