// Builds the database fields for an order from an untrusted request body.
// Prices are always recalculated from the catalog (server-side).
import { cleanShipping, validateShipping, type ShippingDetails } from "./checkout";
import { orderItems, sanitizeLines, stockItems } from "./orders";
import { priceCart } from "./pricing";

export interface OrderDraftBody {
  lines?: unknown;
  shipping?: ShippingDetails;
}

export function buildOrderFields(body: OrderDraftBody) {
  const cart = priceCart(sanitizeLines(body.lines));
  if (cart.lines.length === 0) return { error: "empty_cart" } as const;
  if (!body.shipping || Object.keys(validateShipping(body.shipping)).length > 0) {
    return { error: "invalid_shipping" } as const;
  }
  const s = cleanShipping(body.shipping);
  return {
    fields: {
      first_name: s.firstName,
      last_name: s.lastName,
      phone: s.phone,
      email: s.email,
      city: s.city,
      address: s.address,
      notes: s.notes ?? null,
      items: orderItems(cart),
      gift_sleeve: null, // promotion ended; column kept for older orders
      stock_items: stockItems(cart),
      subtotal: cart.subtotal,
      shipping: cart.shipping,
      total: cart.total,
    },
  } as const;
}
