"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { addToCart, lineKey, setQuantity, useCart, type CartLine } from "@/lib/cart";
import { closeCartDrawer, useCartDrawerOpen } from "@/lib/cart-drawer";
import * as fpixel from "@/lib/fpixel";
import { RING_PRICE, RING_SLUG, SLEEVE_BUMP_PRICE, SLEEVE_PRICE, SLEEVE_SLUG } from "@/lib/offers";
import { isBottle, lineOptions, pixelContents, priceCart } from "@/lib/pricing";
import { RING_COLORS, SLEEVE_COLORS, formatPrice, getProduct } from "@/lib/products";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/shipping";
import { lineImage, ringImages, sleeveImages } from "@/lib/variant-images";
import ProductArt from "./ProductArt";
import QuantitySelector from "./QuantitySelector";

interface AddOn {
  key: string;
  title: string;
  note: string;
  price: number;
  regular?: number;
  img?: string;
  line: CartLine;
}

/** Slide-out cart (from the start/right side in RTL). */
export default function CartDrawer() {
  const open = useCartDrawerOpen();
  const lines = useCart();
  const cart = priceCart(lines);
  const panelRef = useRef<HTMLDivElement>(null);
  const progress = Math.min(100, (cart.subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    panelRef.current?.querySelector<HTMLElement>("button, a")?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeCartDrawer();
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [open]);

  // ── One-tap add-ons: a size-matched cooling sleeve and an extra carry ring
  const bottleLine = cart.lines.find((l) => isBottle(l.product));
  const sleeveUnits = cart.lines.filter((l) => l.product.slug === SLEEVE_SLUG).reduce((n, l) => n + l.line.quantity, 0);
  const bumpAvailable = cart.bottleCount > sleeveUnits;
  const sleeveSize = bottleLine?.product.size;
  const sleeveProduct = getProduct(SLEEVE_SLUG);
  const hasRing = cart.lines.some((l) => l.product.slug === RING_SLUG);

  const addOns: AddOn[] = [];
  if (sleeveProduct && sleeveSize && sleeveUnits < cart.bottleCount) {
    for (const c of SLEEVE_COLORS) {
      addOns.push({
        key: `sleeve-${c.id}`,
        title: `שרוול קירור · ${c.name}`,
        note: `מידה ${sleeveSize}, מותאם לבקבוק`,
        price: bumpAvailable ? SLEEVE_BUMP_PRICE : SLEEVE_PRICE,
        regular: bumpAvailable ? SLEEVE_PRICE : undefined,
        img: sleeveImages(sleeveSize, c.id)[0]?.src,
        line: { slug: SLEEVE_SLUG, quantity: 1, size: sleeveSize, color: c.id, ...(bumpAvailable && { offer: "bump" as const }) },
      });
    }
  }
  if (!hasRing && cart.lines.length > 0) {
    for (const c of Object.values(RING_COLORS)) {
      addOns.push({
        key: `ring-${c.id}`,
        title: `טבעת נשיאה נוספת · ${c.name}`,
        note: "להחלפה או לבקבוק נוסף",
        price: RING_PRICE,
        img: ringImages(c.id)[0]?.src,
        line: { slug: RING_SLUG, quantity: 1, color: c.id },
      });
    }
  }

  function addOn(a: AddOn) {
    addToCart(a.line);
    fpixel.addToCart({
      contents: [{ id: a.line.slug, quantity: 1, item_price: a.price }],
      value: a.price,
      name: a.title,
    });
  }

  return (
    <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`} aria-hidden={!open} inert={!open}>
      <div
        className={`absolute inset-0 bg-black/30 transition-opacity duration-500 ease-spring ${open ? "opacity-100" : "opacity-0"}`}
        onClick={closeCartDrawer}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="סל הקניות"
        className={`absolute inset-y-0 start-0 flex w-full max-w-md flex-col bg-white shadow-2xl transition-[translate] duration-500 ease-spring ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="text-lg text-ink">סל הקניות</h2>
          <button
            type="button"
            onClick={closeCartDrawer}
            aria-label="סגירת הסל"
            className="flex h-9 w-9 items-center justify-center rounded-full text-ink transition-[background-color] hover:bg-paper"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {cart.lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-5 px-6 text-center">
            <p className="text-stone">הסל ריק. כל בקבוק מגיע עם טבעת סיליקון במתנה.</p>
            <Link href="/shop#bottles" onClick={closeCartDrawer} className="btn-buy rounded-full px-8 py-3.5 text-sm">
              לבחירת הבקבוק שלך
            </Link>
          </div>
        ) : (
          <>
            {/* Free-shipping progress */}
            <div className="border-b border-line px-5 py-3.5" aria-live="polite">
              <p className="text-xs text-ink">
                {cart.toFreeShipping > 0
                  ? `עוד ${formatPrice(cart.toFreeShipping)} למשלוח חינם (משלוח חינם ברכישה מעל ₪${FREE_SHIPPING_THRESHOLD - 1})`
                  : "✓ המשלוח שלך חינם"}
              </p>
              <div
                className="mt-2 h-1.5 overflow-hidden rounded-full bg-paper"
                role="progressbar"
                aria-label="התקדמות למשלוח חינם"
                aria-valuemin={0}
                aria-valuemax={FREE_SHIPPING_THRESHOLD}
                aria-valuenow={Math.min(cart.subtotal, FREE_SHIPPING_THRESHOLD)}
              >
                <div
                  className="h-full origin-right rounded-full bg-copper transition-[width] duration-700 ease-spring"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain">
              <ul className="divide-y divide-line px-5">
                {cart.lines.map(({ line, product, total, regularTotal, freeRing }) => {
                  const key = lineKey(line);
                  const img = lineImage(product, line);
                  return (
                    <li key={key} className="flex gap-4 py-4">
                      <Link
                        href={`/product/${product.slug}`}
                        onClick={closeCartDrawer}
                        className="relative aspect-square w-20 shrink-0 overflow-hidden rounded-xl bg-white ring-1 ring-line"
                      >
                        {img ? (
                          <Image src={img} alt={product.name} fill sizes="80px" className="object-contain" />
                        ) : (
                          <ProductArt variant={product.art} className="h-full w-auto p-2" />
                        )}
                      </Link>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-medium leading-5 text-ink">{product.name}</p>
                          <p className="shrink-0 text-sm tabular-nums text-ink">
                            {formatPrice(total)}
                            {regularTotal > total && (
                              <s className="block text-end text-xs text-stone">{formatPrice(regularTotal)}</s>
                            )}
                          </p>
                        </div>
                        {lineOptions(product, line).length > 0 && (
                          <p className="mt-0.5 text-xs text-stone">{lineOptions(product, line).join(" · ")}</p>
                        )}
                        {freeRing && <p className="mt-0.5 text-xs text-copper-deep">🎁 טבעת {freeRing} – מתנה</p>}
                        <div className="mt-2 flex items-center gap-4">
                          <QuantitySelector size="sm" value={line.quantity} onChange={(q) => setQuantity(key, q)} />
                          <button
                            type="button"
                            onClick={() => setQuantity(key, 0)}
                            className="text-xs text-stone underline-offset-4 hover:text-ink hover:underline"
                          >
                            הסרה
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {addOns.length > 0 && (
                <section className="border-t border-line bg-paper/60 px-5 py-4" aria-labelledby="addons-title">
                  <h3 id="addons-title" className="text-sm text-ink">
                    משלימים את הריטואל
                  </h3>
                  <ul className="mt-3 space-y-2">
                    {addOns.map((a) => (
                      <li key={a.key} className="flex items-center gap-3 rounded-xl bg-white p-2.5 ring-1 ring-line">
                        <span className="relative aspect-square w-12 shrink-0 overflow-hidden rounded-lg bg-white">
                          {a.img && <Image src={a.img} alt="" fill sizes="48px" className="object-contain" />}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm text-ink">{a.title}</span>
                          <span className="block text-xs text-stone">{a.note}</span>
                        </span>
                        <span className="shrink-0 text-end text-sm tabular-nums text-ink">
                          {formatPrice(a.price)}
                          {a.regular && <s className="block text-xs text-stone">{formatPrice(a.regular)}</s>}
                        </span>
                        <button
                          type="button"
                          onClick={() => addOn(a)}
                          aria-label={`הוספה לסל: ${a.title}`}
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-action text-action transition-[background-color,color,scale] duration-200 hover:bg-action hover:text-white active:scale-[0.94]"
                        >
                          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                            <path d="M12 5v14M5 12h14" strokeLinecap="round" />
                          </svg>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>

            <div className="space-y-3 border-t border-line px-5 py-5">
              <div className="flex justify-between text-sm">
                <span className="text-stone">סכום ביניים</span>
                <span className="tabular-nums text-ink">{formatPrice(cart.subtotal)}</span>
              </div>
              <Link
                href="/checkout"
                onClick={() => {
                  fpixel.initiateCheckout({ contents: pixelContents(cart), value: cart.total });
                  closeCartDrawer();
                }}
                className="btn-buy flex w-full items-center justify-center rounded-full px-6 py-4 text-sm active:scale-[0.98]"
              >
                מעבר לתשלום · {formatPrice(cart.total)}
              </Link>
              <Link
                href="/cart"
                onClick={closeCartDrawer}
                className="block text-center text-xs text-stone underline-offset-4 hover:text-ink hover:underline"
              >
                לסל המלא (ושליחת ההזמנה בוואטסאפ)
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
