"use client";

import { useEffect, useRef, useState } from "react";
import {
  clearCart,
  replaceCart,
  setCoupon,
  useCart,
  useCoupon,
  useGiftSleevePick,
  type CartLine,
  type GiftSleevePick,
} from "@/lib/cart";
import CouponField from "../CouponField";
import {
  cleanShipping,
  EMPTY_SHIPPING,
  newOrderRef,
  validateShipping,
  type ShippingDetails,
  type ShippingErrors,
  type ShippingField,
} from "@/lib/checkout";
import * as fpixel from "@/lib/fpixel";
import { pixelContents, priceCart, resolveGiftSleeve } from "@/lib/pricing";
import { ButtonLink } from "../ui";
import { AnyCardNote, LockIcon, PayPalWordmark } from "./CardIcons";
import { WhatsAppIcon } from "../icons";
import OrderConfirmation, { type ConfirmedOrder } from "./OrderConfirmation";
import OrderSummary from "./OrderSummary";
import PaymentStep from "./PaymentStep";
import ShippingForm, { fieldId } from "./ShippingForm";

type Step = "shipping" | "payment";

/** The order saved in the database at step 1 (null when the DB isn't connected). */
interface SavedOrder {
  id: string;
  token: string;
  orderNumber: string;
}

/**
 * Saves (or updates) the pending order. Never blocks the sale: on any failure
 * it returns null and checkout continues with a local order reference.
 */
async function saveOrder(
  existing: SavedOrder | null,
  payload: { lines: CartLine[]; shipping: ShippingDetails; giftPick: GiftSleevePick; coupon?: string | null },
): Promise<{ saved: SavedOrder | null; couponApplied: boolean }> {
  try {
    const res = await fetch(existing ? `/api/orders/${existing.id}` : "/api/orders", {
      method: existing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(existing ? { action: "update", token: existing.token, ...payload } : payload),
    });
    if (!res.ok) return { saved: existing && res.status === 409 ? null : existing, couponApplied: Boolean(payload.coupon) };
    const data = (await res.json()) as { id: string; orderNumber: string; token?: string; couponApplied?: boolean };
    return {
      saved: { id: data.id, orderNumber: data.orderNumber, token: data.token ?? existing?.token ?? "" },
      couponApplied: data.couponApplied ?? false,
    };
  } catch {
    return { saved: existing, couponApplied: Boolean(payload.coupon) };
  }
}

/** Abandoned-checkout capture: the email (and what's in the cart) as soon as it's typed. */
function saveCheckoutDraft(payload: { email: string; fullName: string; phone: string; lines: CartLine[]; coupon: string | null }) {
  fetch("/api/checkout-draft", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    keepalive: true,
  }).catch(() => {
    // Best effort only: never interrupts checkout.
  });
}

function StepBadge({ n, done, active }: { n: number; done: boolean; active: boolean }) {
  return (
    <span
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm ${
        done ? "bg-copper-deep text-ivory" : active ? "bg-copper text-ivory" : "bg-sand text-stone"
      }`}
      aria-hidden="true"
    >
      {done ? "✓" : n}
    </span>
  );
}

export default function CheckoutView({
  images,
  hypEnabled,
}: {
  images: Record<string, string | undefined>;
  hypEnabled: boolean;
}) {
  const cartLines = useCart();
  const giftPick = useGiftSleevePick();
  const coupon = useCoupon();
  const cart = priceCart(cartLines, { coupon });
  const gift = resolveGiftSleeve(cart, giftPick);
  const giftSleeve = gift?.active ? { size: gift.size, colorName: gift.colorName } : undefined;

  const [step, setStep] = useState<Step>("shipping");
  const [shipping, setShipping] = useState<ShippingDetails>(EMPTY_SHIPPING);
  const [errors, setErrors] = useState<ShippingErrors>({});
  const [orderRef, setOrderRef] = useState("");
  const [confirmed, setConfirmed] = useState<ConfirmedOrder | null>(null);
  const [savedOrder, setSavedOrder] = useState<SavedOrder | null>(null);
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const paymentRef = useRef<HTMLElement>(null);
  const [couponNotice, setCouponNotice] = useState("");
  const [restoring, setRestoring] = useState(false);

  // Reminder emails link to /checkout?restore=<token>: rebuild that cart here,
  // so it works on any device (the cart normally lives in this browser only).
  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get("restore");
    if (!token) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from the URL
    setRestoring(true);
    fetch(`/api/checkout-draft?token=${encodeURIComponent(token)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { lines?: CartLine[]; email?: string; fullName?: string; phone?: string } | null) => {
        if (data?.lines?.length) replaceCart(data.lines);
        if (data?.email) {
          const [firstName = "", ...rest] = (data.fullName ?? "").split(" ");
          setShipping((prev) => ({
            ...prev,
            email: prev.email || data.email || "",
            firstName: prev.firstName || firstName,
            lastName: prev.lastName || rest.join(" "),
            phone: prev.phone || data.phone || "",
          }));
        }
      })
      .catch(() => {})
      .finally(() => {
        setRestoring(false);
        window.history.replaceState(null, "", "/checkout");
      });
  }, []);

  // Meta InitiateCheckout: once per visit to /checkout, as soon as the cart is known
  // (the cart loads from storage right after hydration).
  const checkoutTracked = useRef(false);
  const hasItems = cart.lines.length > 0;
  useEffect(() => {
    if (checkoutTracked.current || !hasItems) return;
    checkoutTracked.current = true;
    fpixel.initiateCheckout({ contents: pixelContents(cart), value: cart.total });
  }, [hasItems, cart]);

  if (confirmed) return <OrderConfirmation order={confirmed} />;

  if (cart.lines.length === 0 && restoring) {
    return <p className="mt-12 text-stone">משחזרים את ההזמנה שלכם…</p>;
  }

  if (cart.lines.length === 0) {
    return (
      <div className="mt-12 flex flex-col items-start gap-6 border-t border-line pt-12">
        <p className="text-stone">הסל שלכם ריק כרגע.</p>
        <ButtonLink href="/shop">להתחלת קנייה</ButtonLink>
      </div>
    );
  }

  function emailBlurred() {
    const email = shipping.email.trim();
    if (validateShipping({ ...shipping, email }).email) return;
    saveCheckoutDraft({
      email,
      fullName: `${shipping.firstName} ${shipping.lastName}`.trim(),
      phone: shipping.phone,
      lines: cartLines,
      coupon,
    });
  }

  function updateField(name: ShippingField, value: string) {
    const next = { ...shipping, [name]: value };
    setShipping(next);
    // Once a field shows an error, re-check it live so the message clears as soon as it's fixed.
    if (errors[name]) {
      const fieldError = validateShipping(next)[name];
      setErrors((prev) => ({ ...prev, [name]: fieldError }));
    }
  }

  async function continueToPayment(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (savingRef.current) return;
    const found = validateShipping(shipping);
    setErrors(found);
    const first = (Object.keys(found) as ShippingField[])[0];
    if (first) {
      document.getElementById(fieldId(first))?.focus();
      return;
    }
    const clean = cleanShipping(shipping);
    setShipping(clean);

    // Save the lead / pending order (abandoned-cart capture).
    savingRef.current = true;
    setSaving(true);
    const { saved, couponApplied } = await saveOrder(savedOrder, {
      lines: cartLines,
      shipping: clean,
      giftPick,
      coupon,
    });
    // The server checks the coupon (first order only). If it said no, drop it here
    // too, so the amount sent to PayPal matches the saved order exactly.
    if (coupon && !couponApplied) {
      setCoupon(null);
      setCouponNotice("קוד RITUAL10 תקף להזמנה הראשונה בלבד, ולכן לא הופעל בהזמנה הזו.");
    } else {
      setCouponNotice("");
    }
    savingRef.current = false;
    setSaving(false);
    setSavedOrder(saved);
    setOrderRef(saved?.orderNumber || orderRef || newOrderRef());
    setStep("payment");
    requestAnimationFrame(() => paymentRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  function handlePaid(order: { orderId: string; captureId?: string }, marketingOptIn: boolean) {
    // Mark the saved order paid + take stock (server-side, once). keepalive lets
    // the request finish even if the customer closes the tab right away.
    if (savedOrder) {
      fetch(`/api/orders/${savedOrder.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
          action: "paid",
          token: savedOrder.token,
          paypalOrderId: order.orderId,
          paypalCaptureId: order.captureId,
          marketingOptIn,
        }),
      }).catch((err) => console.error("[checkout] could not mark order paid", err));
    }
    setConfirmed({ ...order, orderRef, shipping, cart, giftSleeve });
    clearCart();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const unlocked = step === "payment";

  return (
    <>
    <AnyCardNote className="mt-6 rounded-2xl bg-paper/80 px-4 py-3 ring-1 ring-line/60" />
    <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.45fr] lg:gap-12">
      {/* Order summary first: top on mobile, first (right) column on desktop */}
      <div className="min-w-0 lg:sticky lg:top-28 lg:self-start">
        <OrderSummary cart={cart} gift={gift} images={images} />
        {/* Coupon only before payment: after that the saved order's total is fixed. */}
        {!unlocked && (
          <div className="mt-4">
            <CouponField note="קוד RITUAL10 – 10% הנחה על ההזמנה הראשונה" />
          </div>
        )}
        {couponNotice && (
          <p role="status" className="mt-3 rounded-2xl bg-copper-pale/40 px-4 py-2.5 text-sm text-copper-dark">
            {couponNotice}
          </p>
        )}
      </div>

      <div className="min-w-0 space-y-6">
        {/* Step 1 — shipping */}
        <section
          aria-labelledby="step-shipping"
          className="rounded-[var(--radius-card)] bg-paper/80 p-5 shadow-[var(--shadow-soft)] ring-1 ring-line/60 sm:p-8"
        >
          <div className="mb-6 flex items-center justify-between gap-3">
            <h2 id="step-shipping" className="flex items-center gap-3 font-serif text-2xl text-ink">
              <StepBadge n={1} done={unlocked} active={!unlocked} />
              פרטי משלוח
            </h2>
            {unlocked && (
              <button
                type="button"
                onClick={() => setStep("shipping")}
                className="text-xs text-stone underline-offset-4 hover:text-copper hover:underline"
              >
                עריכה
              </button>
            )}
          </div>

          {unlocked ? (
            <address className="space-y-1 text-sm not-italic leading-6 text-stone">
              <p className="text-ink">
                {shipping.firstName} {shipping.lastName}
              </p>
              <p>
                {shipping.address}, {shipping.city}
              </p>
              <p>
                <span dir="ltr">{shipping.phone}</span> · <span dir="ltr">{shipping.email}</span>
              </p>
              {shipping.notes && <p>הערות לשליח: {shipping.notes}</p>}
            </address>
          ) : (
            <ShippingForm
              values={shipping}
              errors={errors}
              onChange={updateField}
              onSubmit={continueToPayment}
              onEmailBlur={emailBlurred}
              submitting={saving}
            />
          )}
        </section>

        {/* Step 2 — payment */}
        <section
          ref={paymentRef}
          aria-labelledby="step-payment"
          className={`scroll-mt-28 rounded-[var(--radius-card)] p-5 ring-1 sm:p-8 ${
            unlocked ? "bg-paper/80 shadow-[var(--shadow-soft)] ring-line/60" : "bg-paper/40 ring-line/40"
          }`}
        >
          <h2 id="step-payment" className={`flex items-center gap-3 font-serif text-2xl ${unlocked ? "text-ink" : "text-stone"}`}>
            <StepBadge n={2} done={false} active={unlocked} />
            תשלום
          </h2>

          {unlocked ? (
            <div className="mt-6">
              <PaymentStep
                cart={cart}
                shipping={shipping}
                giftSleeve={giftSleeve}
                orderRef={orderRef}
                savedOrder={savedOrder}
                hypEnabled={hypEnabled}
                onPaid={handlePaid}
              />
            </div>
          ) : (
            // Preview of the payment options, so they are known before filling the form.
            <div className="mt-5 space-y-3">
              <ul className="space-y-2.5" aria-label="אמצעי התשלום באתר">
                <li className="flex items-center gap-3 rounded-2xl border border-line/70 bg-white/70 px-4 py-3.5">
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] text-ink">PayPal או כרטיס אשראי</span>
                    <span className="block text-xs leading-5 text-stone">גם בלי חשבון PayPal – משלמים ישירות בכרטיס</span>
                  </span>
                  <PayPalWordmark />
                </li>
                <li className="flex items-center gap-3 rounded-2xl border border-line/70 bg-white/70 px-4 py-3.5">
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] text-ink">הזמנה בוואטסאפ</span>
                    <span className="block text-xs leading-5 text-stone">נציג יחזור אליכם לתיאום תשלום ומשלוח</span>
                  </span>
                  <WhatsAppIcon className="h-5 w-5 shrink-0 text-[#25D366]" />
                </li>
              </ul>
              <p className="flex items-center gap-2 text-sm text-stone">
                <LockIcon className="h-4 w-4 shrink-0" />
                כפתורי התשלום ייפתחו אחרי מילוי פרטי המשלוח
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
    </>
  );
}
