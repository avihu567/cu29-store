// Cart pricing & order text — shared by the product page and the cart so they
// always agree. Client-safe (no node APIs).
import type { CartLine, GiftSleevePick } from "./cart";
import {
  FREE_RING_VALUE,
  GIFT_SLEEVE_MIN_BOTTLES,
  ORDER_DISCOUNT_LABEL,
  SLEEVE_BUMP_PRICE,
  SLEEVE_PRICE,
  SLEEVE_SLUG,
} from "./offers";
import { RING_COLORS, SLEEVE_COLORS, formatPrice, getProduct, isPurchasable, type Product, type RingColorId } from "./products";
import { shippingFor } from "./shipping";
import { couponDiscount, normalizeCouponInput } from "./coupons";
import type { PixelContent } from "./fpixel";

/** Bottles are the products that come with a free silicone ring. */
export const isBottle = (p: Product) => Boolean(p.ringColors);

export interface PricedLine {
  line: CartLine;
  product: Product & { price: number };
  /** Total for this line after offers. */
  total: number;
  /** Total at regular prices (for strikethrough). */
  regularTotal: number;
  /** Units priced at the bump price. */
  bumpUnits: number;
  /** Free ring color name (bottles only). */
  freeRing?: string;
}

export interface PricedCart {
  lines: PricedLine[];
  /** Items after per-item offers (bump sleeve), before the order discount. */
  subtotal: number;
  /** Coupon discount (₪, whole shekels); 0 without a valid code. */
  discount: number;
  /** The coupon code that produced the discount, if any. */
  coupon?: string;
  shipping: number;
  /** What the customer pays: subtotal − discount + shipping. */
  total: number;
  /** True when the order ships free (it contains a bottle). */
  freeShipping: boolean;
  /** Bottles still missing for the gift sleeve (0 once reached). */
  bottlesToGiftSleeve: number;
  giftSleeveUnlocked: boolean;
  bottleCount: number;
}

export function priceCart(cartLines: CartLine[], options: { coupon?: string | null } = {}): PricedCart {
  const resolved = cartLines.flatMap((line) => {
    const product = getProduct(line.slug);
    return product && isPurchasable(product) ? [{ line, product }] : [];
  });

  const bottleCount = resolved
    .filter(({ product }) => isBottle(product))
    .reduce((n, { line }) => n + line.quantity, 0);

  // Each bottle in the cart unlocks one sleeve at the bump price.
  let bumpAllowance = bottleCount;

  const lines: PricedLine[] = resolved.map(({ line, product }) => {
    const regularTotal = product.price * line.quantity;
    let total = regularTotal;
    let bumpUnits = 0;

    if (product.slug === SLEEVE_SLUG && line.offer === "bump") {
      bumpUnits = Math.min(line.quantity, bumpAllowance);
      bumpAllowance -= bumpUnits;
      total = bumpUnits * SLEEVE_BUMP_PRICE + (line.quantity - bumpUnits) * SLEEVE_PRICE;
    }

    const freeRing =
      isBottle(product) && line.color && line.color in RING_COLORS
        ? RING_COLORS[line.color as RingColorId].name
        : undefined;

    return { line, product, total, regularTotal, bumpUnits, freeRing };
  });

  const subtotal = lines.reduce((s, l) => s + l.total, 0);
  // Callers pass only validated codes (server-checked); pricing just applies them.
  const coupon = lines.length > 0 ? normalizeCouponInput(options.coupon) : undefined;
  const discount = couponDiscount(coupon, subtotal);
  const shipping = lines.length > 0 ? shippingFor(bottleCount) : 0;

  return {
    lines,
    subtotal,
    discount,
    ...(coupon && discount > 0 && { coupon }),
    shipping,
    total: subtotal - discount + shipping,
    freeShipping: lines.length > 0 && shipping === 0,
    bottlesToGiftSleeve: Math.max(0, GIFT_SLEEVE_MIN_BOTTLES - bottleCount),
    giftSleeveUnlocked: bottleCount >= GIFT_SLEEVE_MIN_BOTTLES,
    bottleCount,
  };
}

/** Meta Pixel `contents` for a priced cart (per-unit price after offers). */
export function pixelContents(cart: PricedCart): PixelContent[] {
  return cart.lines.map((l) => ({
    id: l.product.slug,
    quantity: l.line.quantity,
    item_price: Math.round((l.total / l.line.quantity) * 100) / 100,
  }));
}

/** Option text for a line, e.g. ["מידה: 700 מ״ל", "צבע: אפור"]. */
export function lineOptions(product: Product, line: CartLine): string[] {
  const size = line.size ?? (isBottle(product) ? product.size : undefined);
  const colorName =
    !isBottle(product) && line.color
      ? product.colorOptions?.find((c) => c.id === line.color)?.name
      : undefined;
  return [size && `מידה: ${size}`, colorName && `צבע: ${colorName}`].filter(Boolean) as string[];
}

export interface GiftSleeveChoice {
  size: string;
  colorName: string;
}

export interface ResolvedGiftSleeve extends GiftSleeveChoice {
  colorId: string;
  colorHex: string;
  sizes: string[];
  /** True once the cart reaches the gift threshold. */
  active: boolean;
}

/** The gift sleeve for this cart, with defaults (size = first bottle's size). */
export function resolveGiftSleeve(cart: PricedCart, pick: GiftSleevePick): ResolvedGiftSleeve | undefined {
  const sleeve = getProduct(SLEEVE_SLUG);
  const sizes = sleeve?.sizeOptions ?? [];
  if (!sleeve || sizes.length === 0) return undefined;
  const firstBottleSize = cart.lines.find((l) => isBottle(l.product))?.product.size;
  const size =
    pick.size && sizes.includes(pick.size)
      ? pick.size
      : firstBottleSize && sizes.includes(firstBottleSize)
        ? firstBottleSize
        : (sizes[1] ?? sizes[0]);
  const color = SLEEVE_COLORS.find((c) => c.id === pick.color) ?? SLEEVE_COLORS[0];
  return {
    size,
    colorName: color.name,
    colorId: color.id,
    colorHex: color.hex,
    sizes,
    active: cart.giftSleeveUnlocked,
  };
}

/** WhatsApp order text for a priced cart. */
export function buildOrderMessage(
  cart: PricedCart,
  { giftSleeve, footer = [] }: { giftSleeve?: GiftSleeveChoice; footer?: string[] } = {},
): string {
  const rows: string[] = ["שלום CU29, אשמח להזמין:"];

  for (const l of cart.lines) {
    const priceNote = l.bumpUnits > 0 ? ` (מחיר מבצע, במקום ${formatPrice(l.regularTotal)})` : "";
    rows.push(
      [
        `• ${l.product.name}`,
        ...lineOptions(l.product, l.line),
        `כמות: ${l.line.quantity}`,
        `${formatPrice(l.total)}${priceNote}`,
      ].join(" | "),
    );
    if (l.freeRing) {
      rows.push(
        `   + טבעת נשיאה מסיליקון · ${l.freeRing} × ${l.line.quantity} – מתנה (שווי ${formatPrice(FREE_RING_VALUE)} ליחידה)`,
      );
    }
  }

  if (cart.giftSleeveUnlocked && giftSleeve) {
    rows.push(
      `• 🎁 שרוול קירור ממותג CU29 במתנה | מידה: ${giftSleeve.size} | צבע: ${giftSleeve.colorName} | חינם`,
    );
  }

  if (cart.discount > 0) rows.push(`${ORDER_DISCOUNT_LABEL}: -${formatPrice(cart.discount)}`);
  rows.push(`משלוח: ${cart.shipping === 0 ? "חינם" : formatPrice(cart.shipping)}`);
  rows.push(`סה״כ: ${formatPrice(cart.total)}`);
  return [...rows, ...footer].join("\n");
}
