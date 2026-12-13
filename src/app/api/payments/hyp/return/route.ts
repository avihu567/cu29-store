// GET /api/payments/hyp/return — HYP's "successful transaction" address.
// Set it in the HYP portal: Settings → Payment Page and API → post-transaction
// address → custom link: https://www.cu29ritual.com/api/payments/hyp/return
//
// HYP redirects the customer here with Id, CCode, Amount, ACode, Order, Fild1-3,
// Sign. Nothing is trusted until HYP confirms the redirect (APISign VERIFY).
// Then: amount checked against the order → status paid (or payment_review on a
// mismatch), stock taken once, emails sent once, and the customer lands on
// /checkout/thank-you.
import { after } from "next/server";
import { sendOrderConfirmation } from "@/lib/email/send-order-confirmation";
import { browserContext, sendPurchase } from "@/lib/meta-capi";
import { markCheckoutRecovered } from "@/lib/marketing";
import type { OrderRow } from "@/lib/orders";
import { getHypConfig, verifyHypReturn } from "@/lib/payments/hyp";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

const redirect = (request: Request, path: string) => Response.redirect(new URL(path, request.url), 303);

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const rawQuery = url.search.slice(1);
  const q = url.searchParams;
  const orderNumber = (q.get("Order") ?? "").slice(0, 40);
  const failed = (reason: string) =>
    redirect(request, `/checkout/thank-you?status=${reason}${orderNumber ? `&order=${encodeURIComponent(orderNumber)}` : ""}`);

  try {
    const cfg = getHypConfig();
    if (!cfg) return failed("error");

    // 0 = approved. (700 / 800 only exist for J5 / postponed deals, which we don't use.)
    if (q.get("CCode") !== "0") return failed("declined");
    if (!(await verifyHypReturn(cfg, rawQuery))) {
      console.error("[hyp] VERIFY rejected the redirect for order", orderNumber);
      return failed("unverified");
    }

    const db = getSupabaseAdmin();
    if (!db) {
      console.error("[hyp] payment verified but the database is unavailable, order", orderNumber);
      return failed("error");
    }

    const { data: order } = await db
      .from("orders")
      .select("id, status, total, access_token")
      .eq("order_number", orderNumber)
      .maybeSingle();
    if (!order) return failed("error");

    const paidAmount = Number(q.get("Amount"));
    const amountOk = Math.abs(paidAmount - Number(order.total)) < 0.01;
    const transactionId = (q.get("Id") ?? "").slice(0, 64);

    if (order.status === "pending_payment") {
      const { data, error } = await db.rpc("mark_order_paid", {
        p_order_id: order.id,
        p_status: amountOk ? "paid" : "payment_review",
        // The shared function stores PayPal-named columns; for HYP they hold the
        // transaction Id and approval code, and payment_method is set just below.
        p_paypal_order_id: transactionId ? `HYP-${transactionId}` : null,
        p_paypal_capture_id: (q.get("ACode") ?? "").slice(0, 64) || null,
        p_marketing_opt_in: null,
      });
      if (error) {
        console.error("[hyp] mark paid failed", error);
        return failed("error");
      }
      const row = (Array.isArray(data) ? data[0] : data) as OrderRow | undefined;
      if (row && (row.status === "paid" || row.status === "payment_review")) {
        await db.from("orders").update({ payment_method: "hyp" }).eq("id", order.id);
        const forEmail = { ...row, payment_method: "hyp" } as OrderRow;
        // First transition only (a refresh of this URL finds the order already paid).
        after(() => sendOrderConfirmation(forEmail).then((r) => console.log("[email]", row.order_number, r)));
        after(() => markCheckoutRecovered(db, row.email));
        // Meta Conversions API: server-side Purchase (same event ID as the thank-you page pixel).
        if (row.status === "paid") {
          const ctx = browserContext(request);
          after(() => sendPurchase(row, ctx).then((r) => console.log("[meta-capi]", row.order_number, r)));
        }
      }
    }

    return redirect(
      request,
      `/checkout/thank-you?order=${encodeURIComponent(orderNumber)}&t=${encodeURIComponent(order.access_token)}`,
    );
  } catch (err) {
    console.error("[hyp] return failed", err);
    return failed("error");
  }
}
