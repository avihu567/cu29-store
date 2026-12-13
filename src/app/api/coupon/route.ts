// POST /api/coupon { code } → { valid, code? }
// Checks a typed coupon code on the server, so the real codes never ship in
// the browser bundle. (Whether it's the customer's first order is checked
// again when the order is saved — see lib/order-draft.ts.)
import { knownCoupon } from "@/lib/coupons-server";

export async function POST(request: Request): Promise<Response> {
  let body: { code?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ valid: false }, { status: 400 });
  }
  const code = knownCoupon(body.code);
  return Response.json(code ? { valid: true, code } : { valid: false });
}
