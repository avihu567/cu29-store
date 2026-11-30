// "Choose your look": named ring + sleeve pairings for the copper bottle.
// Shared by the homepage section and the product page (URL presets + look name).
// Client-safe.
import type { GalleryImage, RingColorId } from "./products";

export type SleeveColorId = "gray" | "pink";

export interface Look {
  id: string;
  name: string;
  line: string;
  ring: RingColorId;
  /** Omitted = no sleeve. */
  sleeve?: SleeveColorId;
  /** Short Hebrew description of the pairing. */
  pairing: string;
  image: GalleryImage;
  /** The ring, shown as a small inset when the main photo hides it under the sleeve. */
  ringImage?: GalleryImage;
}

/** The bottle the look cards open. */
export const LOOK_PRODUCT_SLUG = "copper-bottle-700ml";

export const LOOKS: Look[] = [
  {
    id: "urban-charcoal",
    name: "Urban Charcoal",
    line: "מינימליסטי, לעבודה ולעיר.",
    ring: "charcoal",
    sleeve: "gray",
    pairing: "טבעת פחם · שרוול אפור כהה",
    image: {
      src: "/images/products/sleeve-black-700-950-front.jpg",
      alt: "בקבוק נחושת CU29 בשרוול קירור אפור כהה – הלוק Urban Charcoal",
    },
    ringImage: { src: "/images/products/ring-black-top.jpg", alt: "טבעת נשיאה מסיליקון בצבע פחם" },
  },
  {
    id: "blush-ritual",
    name: "Blush Ritual",
    line: "רך ונשי, לבוקר איטי ולסטודיו.",
    ring: "terracotta",
    sleeve: "pink",
    pairing: "טבעת ורוד עתיק · שרוול ורוד",
    image: {
      src: "/images/products/sleeve-pink-700-950-front.jpg",
      alt: "בקבוק נחושת CU29 בשרוול קירור ורוד – הלוק Blush Ritual",
    },
    ringImage: { src: "/images/products/ring-pink-top.jpg", alt: "טבעת נשיאה מסיליקון בצבע ורוד עתיק" },
  },
  {
    id: "pure-copper",
    name: "Pure Copper",
    line: "הנחושת במלוא הברק, בלי הסחות.",
    ring: "charcoal",
    pairing: "טבעת פחם · בלי שרוול",
    image: {
      src: "/images/products/bottle-700-950-ring-black.jpg",
      alt: "בקבוק נחושת CU29 עם טבעת נשיאה בצבע פחם, בלי שרוול – הלוק Pure Copper",
    },
  },
];

// URL values are plain color words: ?ring=charcoal|pink&sleeve=charcoal|pink|none
const RING_PARAM: Record<RingColorId, string> = { charcoal: "charcoal", terracotta: "pink" };
const SLEEVE_PARAM: Record<SleeveColorId, string> = { gray: "charcoal", pink: "pink" };

export function lookHref(look: Look): string {
  const params = new URLSearchParams({
    ring: RING_PARAM[look.ring],
    sleeve: look.sleeve ? SLEEVE_PARAM[look.sleeve] : "none",
  });
  return `/product/${LOOK_PRODUCT_SLUG}?${params}`;
}

/**
 * Read a look preset from a query string. `sleeve` is null for "no sleeve",
 * undefined when the URL says nothing about it.
 */
export function parseLookParams(search: string): { ring?: RingColorId; sleeve?: SleeveColorId | null } {
  const q = new URLSearchParams(search);
  const ring = q.get("ring");
  const sleeve = q.get("sleeve");
  return {
    ring: ring === "pink" || ring === "terracotta" ? "terracotta" : ring === "charcoal" || ring === "black" ? "charcoal" : undefined,
    sleeve:
      sleeve === "pink"
        ? "pink"
        : sleeve === "charcoal" || sleeve === "gray" || sleeve === "black"
          ? "gray"
          : sleeve === "none"
            ? null
            : undefined,
  };
}

/** Name of the current pairing on the product page. */
export function lookName(ring: RingColorId, hasSleeve: boolean): string {
  if (ring === "terracotta") return "Blush Ritual";
  return hasSleeve ? "Urban Charcoal" : "Pure Copper";
}

/** The sleeve color that completes a ring's look. */
export const matchingSleeve = (ring: RingColorId): SleeveColorId => (ring === "terracotta" ? "pink" : "gray");
