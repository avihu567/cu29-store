// POST /api/unsubscribe { token } — opt out of the newsletter or of cart
// reminders. A POST (from the confirm button on /newsletter/unsubscribe), so
// email security scanners that pre-open links can't unsubscribe anyone.
import { DB_NOT_CONFIGURED, getSupabaseAdmin, serverError } from "@/lib/supabase-admin";

async function handlePOST(request: Request) {
  let body: { token?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "bad_request" }, { status: 400 });
  }
  const token = typeof body.token === "string" ? body.token.trim() : "";
  if (!/^[a-f0-9]{16,64}$/i.test(token)) return Response.json({ error: "not_found" }, { status: 404 });

  const db = getSupabaseAdmin();
  if (!db) return Response.json(DB_NOT_CONFIGURED, { status: 503 });
  const now = new Date().toISOString();

  const { data: sub } = await db
    .from("subscribers")
    .update({ status: "unsubscribed", unsubscribed_at: now, updated_at: now })
    .eq("token", token)
    .select("id")
    .maybeSingle();

  const { data: draft } = await db
    .from("abandoned_checkouts")
    .update({ status: "opted_out", updated_at: now })
    .eq("token", token)
    .select("id")
    .maybeSingle();

  if (!sub && !draft) return Response.json({ error: "not_found" }, { status: 404 });
  return Response.json({ ok: true });
}

export async function POST(request: Request): Promise<Response> {
  try {
    return await handlePOST(request);
  } catch (err) {
    return serverError("unsubscribe", err);
  }
}
