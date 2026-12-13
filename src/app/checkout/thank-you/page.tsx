// Card payment (HYP) result page. /api/payments/hyp/return verifies the payment
// with HYP and sends the customer here: ?order=CU29-1234&t=<order token> on
// success, or ?status=declined|unverified|error when the payment didn't go through.
import type { Metadata } from "next";
import Link from "next/link";
import { createHash, timingSafeEqual } from "node:crypto";
import { Suspense } from "react";
import PaidOrderEffects from "@/components/checkout/PaidOrderEffects";
import { WhatsAppIcon } from "@/components/icons";
import { Container } from "@/components/ui";
import { orderDiscount, type OrderItem } from "@/lib/orders";
import { formatPrice, whatsappLink } from "@/lib/products";
import { DELIVERY_TIME } from "@/lib/shipping";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export const metadata: Metadata = {
  title: "תודה על ההזמנה",
  robots: { index: false, follow: false },
};

type Search = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const sameToken = (a: string, b: string) =>
  timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

export default function ThankYouPage({ searchParams }: { searchParams: Promise<Search> }) {
  return (
    <Container className="py-12 sm:py-16">
      <Suspense fallback={<p className="mt-10 text-center text-stone">טוען את פרטי ההזמנה…</p>}>
        <Result searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}

async function Result({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const orderNumber = one(sp.order).slice(0, 40);
  const status = one(sp.status);
  if (status) return <PaymentProblem status={status} orderNumber={orderNumber} />;

  const db = getSupabaseAdmin();
  const token = one(sp.t);
  if (!db || !orderNumber || !token) return <PaymentProblem status="error" orderNumber={orderNumber} />;

  const { data: order } = await db
    .from("orders")
    .select("order_number, status, access_token, first_name, last_name, city, address, phone, email, items, gift_sleeve, subtotal, shipping, total")
    .eq("order_number", orderNumber)
    .maybeSingle();
  if (!order || !sameToken(token, order.access_token) || order.status === "pending_payment" || order.status === "cancelled") {
    return <PaymentProblem status="error" orderNumber={orderNumber} />;
  }

  const items = (order.items ?? []) as OrderItem[];
  const total = Number(order.total);

  return (
    <div className="mx-auto mt-4 max-w-2xl">
      <PaidOrderEffects
        orderNumber={order.order_number}
        contents={items.map((i) => ({ id: i.slug, quantity: i.quantity, item_price: i.unitPrice }))}
        value={total}
      />
      <div className="rounded-[var(--radius-card)] bg-paper/80 px-6 py-10 text-center shadow-[var(--shadow-soft)] ring-1 ring-line/60 sm:px-10">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-copper-pale/60 text-copper-deep">
          <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="m5 12.5 4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <h1 className="mt-6 font-serif text-3xl font-light text-ink sm:text-4xl" role="status">
          תודה, {order.first_name}. ההזמנה התקבלה.
        </h1>
        <p className="mx-auto mt-4 max-w-md text-[15px] leading-8 text-stone">
          התשלום בכרטיס האשראי אושר והטקס שלך כבר בדרך. אישור הזמנה נשלח למייל, ואנחנו נעדכן אותך כשהחבילה יוצאת.
        </p>
        <dl className="mx-auto mt-8 grid max-w-md gap-3 rounded-2xl bg-white px-5 py-5 text-start text-sm ring-1 ring-line/60">
          <div className="flex justify-between gap-4">
            <dt className="text-stone">מספר הזמנה</dt>
            <dd className="font-medium text-ink" dir="ltr">
              {order.order_number}
            </dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-line/70 pt-3">
            <dt className="text-stone">סה״כ שולם</dt>
            <dd className="font-serif text-lg text-ink">{formatPrice(total)}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <section className="rounded-[var(--radius-card)] bg-cream/60 p-6 ring-1 ring-line/60">
          <h2 className="font-serif text-xl text-ink">פרטי משלוח</h2>
          <address className="mt-3 space-y-1 text-sm not-italic leading-6 text-stone">
            <p className="text-ink">
              {order.first_name} {order.last_name}
            </p>
            <p>
              {order.address}, {order.city}
            </p>
            <p dir="ltr" className="text-end">
              {order.phone}
            </p>
          </address>
          <p className="mt-4 text-xs text-copper-dark">זמן אספקה משוער: {DELIVERY_TIME}</p>
        </section>
        <section className="rounded-[var(--radius-card)] bg-cream/60 p-6 ring-1 ring-line/60">
          <h2 className="font-serif text-xl text-ink">מה בהזמנה</h2>
          <ul className="mt-3 space-y-2.5 text-sm leading-6">
            {items.map((i) => (
              <li key={`${i.slug}|${i.options.join("|")}`}>
                <span className="text-ink">
                  {i.name} × {i.quantity}
                </span>
                {i.options.length > 0 && <span className="block text-xs text-stone">{i.options.join(" · ")}</span>}
                {i.freeRing && <span className="block text-xs text-copper-dark">🎁 טבעת נשיאה · {i.freeRing} — מתנה</span>}
              </li>
            ))}
            {order.gift_sleeve && (
              <li className="text-copper-dark">
                🎁 שרוול קירור במתנה · {order.gift_sleeve.size} · {order.gift_sleeve.colorName}
              </li>
            )}
            {orderDiscount(order) > 0 && (
              <li className="border-t border-line/70 pt-2.5 text-copper-deep">
                קופון RITUAL10 (10%): -{formatPrice(orderDiscount(order))}
              </li>
            )}
            <li className="border-t border-line/70 pt-2.5 text-stone">
              משלוח: {Number(order.shipping) === 0 ? "חינם" : formatPrice(Number(order.shipping))}
            </li>
          </ul>
        </section>
      </div>

      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Link href="/shop" className="btn-copper inline-flex items-center justify-center rounded-full px-9 py-4 text-sm tracking-[0.08em]">
          חזרה לחנות
        </Link>
        <a
          href={whatsappLink(`שלום CU29, יש לי שאלה לגבי הזמנה ${order.order_number}`)}
          target="_blank"
          rel="noopener noreferrer"
          className="lift inline-flex items-center justify-center gap-2 rounded-full border border-ink/20 px-7 py-4 text-sm text-ink"
        >
          <WhatsAppIcon className="h-5 w-5 text-[#25D366]" />
          שאלה על ההזמנה
        </a>
      </div>
    </div>
  );
}

function PaymentProblem({ status, orderNumber }: { status: string; orderNumber: string }) {
  const declined = status === "declined";
  const ref = orderNumber ? ` (הזמנה ${orderNumber})` : "";
  return (
    <div className="mx-auto mt-4 max-w-xl rounded-[var(--radius-card)] bg-paper/80 px-6 py-10 text-center shadow-[var(--shadow-soft)] ring-1 ring-line/60 sm:px-10">
      <h1 className="font-serif text-3xl font-light text-ink" role="alert">
        {declined ? "התשלום לא אושר" : "לא הצלחנו לאשר את התשלום"}
      </h1>
      <p className="mx-auto mt-4 max-w-md text-[15px] leading-8 text-stone">
        {declined
          ? "חברת האשראי לא אישרה את העסקה, והכרטיס לא חויב. אפשר לנסות שוב, לשלם ב-PayPal או להזמין בוואטסאפ."
          : `לא הצלחנו לקבל אישור על התשלום מחברת הסליקה${ref}. אם הכרטיס חויב, נציג יחזור אליכם לאישור ההזמנה – או כתבו לנו בוואטסאפ ונבדוק מיד.`}
      </p>
      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Link href="/checkout" className="btn-copper inline-flex items-center justify-center rounded-full px-8 py-4 text-sm">
          חזרה לתשלום
        </Link>
        <a
          href={whatsappLink(`שלום CU29, הייתה לי בעיה בתשלום באשראי${ref}`)}
          target="_blank"
          rel="noopener noreferrer"
          className="lift inline-flex items-center justify-center gap-2 rounded-full border border-ink/20 px-7 py-4 text-sm text-ink"
        >
          <WhatsAppIcon className="h-5 w-5 text-[#25D366]" />
          עזרה בוואטסאפ
        </a>
      </div>
    </div>
  );
}
