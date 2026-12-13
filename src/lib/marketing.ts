// Newsletter + abandoned-checkout helpers. Server-only (uses the admin DB client).
import type { SupabaseClient } from "@supabase/supabase-js";

export const SITE = "https://www.cu29ritual.com";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Lower-cased, trimmed email, or "" when it doesn't look like an address. */
export function cleanEmail(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const e = raw.trim().toLowerCase();
  return e.length <= 254 && EMAIL_RE.test(e) ? e : "";
}

/** One opt-out page for both lists; the token says which record it is. */
export const unsubscribeUrl = (token: string) => `${SITE}/newsletter/unsubscribe?token=${encodeURIComponent(token)}`;

/** Reminder link that rebuilds the cart on any device. */
export const restoreUrl = (token: string) =>
  `${SITE}/checkout?restore=${encodeURIComponent(token)}&utm_source=email&utm_medium=reminder&utm_campaign=abandoned_cart`;

/** An order for this email went through: its abandoned checkout is recovered. */
export async function markCheckoutRecovered(db: SupabaseClient, email: string): Promise<void> {
  const e = cleanEmail(email);
  if (!e) return;
  const { error } = await db
    .from("abandoned_checkouts")
    .update({ status: "recovered", updated_at: new Date().toISOString() })
    .eq("email", e)
    .eq("status", "abandoned");
  if (error) console.error("[marketing] mark recovered failed", error.message);
}
