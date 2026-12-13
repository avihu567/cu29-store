"use client";

import { useEffect, useRef } from "react";
import { clearCart } from "@/lib/cart";
import * as fpixel from "@/lib/fpixel";
import type { PixelContent } from "@/lib/fpixel";

/**
 * Runs once on the card-payment thank-you page: empties the cart and sends the
 * Meta Purchase event (at most once per order, even on refresh).
 */
export default function PaidOrderEffects({
  orderNumber,
  contents,
  value,
}: {
  orderNumber: string;
  contents: PixelContent[];
  value: number;
}) {
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    clearCart();
    fpixel.purchaseOnce({ contents, value, orderId: orderNumber });
  }, [orderNumber, contents, value]);
  return null;
}
