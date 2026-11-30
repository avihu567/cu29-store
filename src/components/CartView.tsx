"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import { lineKey, setQuantity, useCart } from "@/lib/cart";
import { formatPrice, whatsappLink } from "@/lib/products";
import { FREE_RING_VALUE, SLEEVE_BUMP_PRICE, SLEEVE_PRICE } from "@/lib/offers";
import { buildOrderMessage, lineOptions, pixelContents, priceCart } from "@/lib/pricing";
import * as fpixel from "@/lib/fpixel";
import { WhatsAppIcon } from "./icons";
import ProductImage from "./ProductImage";
import { lineImage } from "@/lib/variant-images";
import QuantitySelector from "./QuantitySelector";
import ShippingProgress from "./ShippingProgress";
import { AnyCardNote } from "./checkout/CardIcons";
import { ButtonLink } from "./ui";

export default function CartView({
  images,
}: {
  images: Record<string, string | undefined>;
}) {
  // Checkout consent. Terms are required; marketing is optional and must
  // always start unchecked (never pre-checked, never required).
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [showTermsError, setShowTermsError] = useState(false);
  const termsRef = useRef<HTMLInputElement>(null);
  const termsId = useId();
  const marketingId = useId();
  const errorId = useId();

  const cart = priceCart(useCart());

  if (cart.lines.length === 0) {
    return (
      <div className="mt-12 flex flex-col items-start gap-6 border-t border-line pt-12">
        <p className="text-stone">הסל שלכם ריק כרגע.</p>
        <ButtonLink href="/shop">להתחלת קנייה</ButtonLink>
      </div>
    );
  }

  // Value of everything the customer gets for free or discounted.
  const savings =
    cart.bottleCount * FREE_RING_VALUE +
    cart.lines.reduce((s, l) => s + (l.regularTotal - l.total), 0);

  const message = buildOrderMessage(cart, {
    footer: [
      "",
      "✓ קראתי ואני מסכים/ה לתקנון האתר ולמדיניות הביטולים וההחזרות",
      `עדכונים ומבצעים במייל, SMS ו-WhatsApp: ${marketingOptIn ? "כן, מאשר/ת" : "לא"}`,
    ],
  });

  function guardSubmit(e: React.MouseEvent<HTMLAnchorElement>) {
    if (!agreedToTerms) {
      e.preventDefault();
      setShowTermsError(true);
      termsRef.current?.focus();
      return;
    }
    // The order really goes out: track checkout + the WhatsApp contact.
    fpixel.initiateCheckout({ contents: pixelContents(cart), value: cart.total });
    fpixel.contact(cart.total);
  }


  return (
    <div className="mt-10 grid gap-12 lg:grid-cols-[1.6fr_1fr]">
      <ul className="h-fit min-w-0 divide-y divide-line/70 rounded-[var(--radius-card)] bg-paper/80 px-4 sm:px-6 shadow-[var(--shadow-soft)] ring-1 ring-line/60">
        {cart.lines.map(({ line, product, total, regularTotal, bumpUnits, freeRing }) => {
          const key = lineKey(line);
          const options = lineOptions(product, line);
          const isBumpLine = line.offer === "bump";
          return (
            <li key={key} className="flex gap-4 py-6 sm:gap-5">
              <Link
                href={`/product/${product.slug}`}
                className="relative aspect-square w-20 shrink-0 overflow-hidden rounded-2xl bg-white ring-1 ring-line/60 sm:w-24"
              >
                <ProductImage
                  src={lineImage(product, line) ?? images[product.slug]}
                  art={product.art}
                  alt={product.name}
                  sizes="96px"
                  padded={false}
                  artClassName="h-full w-auto p-3"
                />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="min-w-0">
                  <Link href={`/product/${product.slug}`} className="font-serif text-lg text-ink hover:text-copper">
                    {product.name}
                  </Link>
                  <p className="text-sm text-stone">
                    {options.length > 0 && <>{options.join(" · ")} · </>}
                    {isBumpLine && bumpUnits > 0 ? (
                      <>
                        {formatPrice(SLEEVE_BUMP_PRICE)} <s>{formatPrice(SLEEVE_PRICE)}</s>
                      </>
                    ) : (
                      formatPrice(product.price)
                    )}
                  </p>
                  {isBumpLine && bumpUnits < line.quantity && (
                    <p className="mt-1 text-xs text-copper-dark">
                      {bumpUnits === 0
                        ? `המחיר המוזל (${formatPrice(SLEEVE_BUMP_PRICE)}) זמין עם רכישת בקבוק`
                        : `המחיר המוזל חל על שרוול אחד לכל בקבוק בסל`}
                    </p>
                  )}
                  {freeRing && (
                    <p className="mt-1.5 inline-flex flex-wrap items-center gap-x-1.5 rounded-full bg-copper-pale/50 px-3 py-1 text-xs text-copper-dark">
                      <span aria-hidden="true">🎁</span>
                      טבעת נשיאה מסיליקון · {freeRing}
                      {line.quantity > 1 && ` × ${line.quantity}`} — חינם
                      <span className="text-stone">
                        (שווי <s>{formatPrice(FREE_RING_VALUE)}</s>)
                      </span>
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                  <QuantitySelector size="sm" value={line.quantity} onChange={(q) => setQuantity(key, q)} />
                  <span className="w-16 text-end text-sm text-ink">
                    {formatPrice(total)}
                    {regularTotal > total && (
                      <s className="block text-xs text-stone">{formatPrice(regularTotal)}</s>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity(key, 0)}
                    className="text-xs text-stone underline-offset-4 hover:text-copper hover:underline"
                  >
                    הסרה
                  </button>
                </div>
              </div>
            </li>
          );
        })}

      </ul>

      <aside className="h-fit min-w-0 space-y-4 rounded-[var(--radius-card)] bg-cream p-6 sm:p-8 shadow-[var(--shadow-soft)] ring-1 ring-line/60">
        <h2 className="font-serif text-2xl text-ink">סיכום הזמנה</h2>
        <dl className="space-y-3 border-b border-line pb-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-stone">סכום ביניים</dt>
            <dd>{formatPrice(cart.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-stone">משלוח</dt>
            <dd>{cart.shipping === 0 ? "חינם" : formatPrice(cart.shipping)}</dd>
          </div>
          {savings > 0 && (
            <div className="flex justify-between text-copper-deep">
              <dt>🎁 שווי ההטבות בהזמנה</dt>
              <dd>{formatPrice(savings)}</dd>
            </div>
          )}
        </dl>

        <ShippingProgress cart={cart} />

        <div className="flex justify-between font-serif text-xl">
          <span>סה״כ</span>
          <span>{formatPrice(cart.total)}</span>
        </div>

        <Link
          href="/checkout"
          onClick={() => fpixel.initiateCheckout({ contents: pixelContents(cart), value: cart.total })}
          className="btn-copper flex w-full items-center justify-center gap-2 rounded-full px-6 py-4 text-sm tracking-[0.08em]"
        >
          המשך לתשלום
          <span aria-hidden="true">←</span>
        </Link>
        <AnyCardNote />

        <p className="flex items-center gap-3 pt-2 text-xs text-stone before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
          או הזמנה מהירה בוואטסאפ
        </p>
        {/* Checkout consent */}
        <fieldset className="space-y-3 border-t border-line pt-5 text-sm leading-6">
          <legend className="sr-only">אישורים להזמנה</legend>

          <div className="flex items-start gap-3">
            <input
              ref={termsRef}
              id={termsId}
              type="checkbox"
              required
              checked={agreedToTerms}
              onChange={(e) => {
                setAgreedToTerms(e.target.checked);
                if (e.target.checked) setShowTermsError(false);
              }}
              aria-invalid={showTermsError || undefined}
              aria-describedby={showTermsError ? errorId : undefined}
              className={`mt-1 h-4 w-4 shrink-0 accent-copper ${showTermsError ? "outline outline-2 outline-offset-2 outline-red-600" : ""}`}
            />
            <label htmlFor={termsId} className="text-ink">
              קראתי ואני מסכים/ה ל
              <Link href="/terms" target="_blank" rel="noopener noreferrer" className="text-copper-deep underline underline-offset-4">
                תקנון האתר
              </Link>{" "}
              ול
              <Link href="/returns" target="_blank" rel="noopener noreferrer" className="text-copper-deep underline underline-offset-4">
                מדיניות הביטולים וההחזרות
              </Link>
              <span className="text-red-700" aria-hidden="true"> *</span>
            </label>
          </div>
          {showTermsError && (
            <p id={errorId} role="alert" className="ps-7 text-xs text-red-700">
              יש לאשר את תקנון האתר ומדיניות הביטולים וההחזרות כדי להשלים את ההזמנה.
            </p>
          )}

          <div className="flex items-start gap-3">
            <input
              id={marketingId}
              type="checkbox"
              checked={marketingOptIn}
              onChange={(e) => setMarketingOptIn(e.target.checked)}
              className="mt-1 h-4 w-4 shrink-0 accent-copper"
            />
            <label htmlFor={marketingId} className="text-stone">
              אני מעוניין/ת לקבל עדכונים ומבצעים במייל, SMS ו-WhatsApp
            </label>
          </div>
        </fieldset>

        <a
          href={whatsappLink(message)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={guardSubmit}
          aria-disabled={!agreedToTerms}
          className={`flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 text-sm text-white transition-opacity ${agreedToTerms ? "lift" : "opacity-50"}`}
        >
          <WhatsAppIcon />
          הזמנה בוואטסאפ
        </a>
        <p className="text-center text-xs leading-5 text-stone">
          נציג יחזור אליכם לאישור ההזמנה ולתיאום תשלום ומשלוח.
        </p>
      </aside>
    </div>
  );
}
