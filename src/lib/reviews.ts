import type { CategoryId } from "./products";

export interface Review {
  name: string;
  city: string;
  rating: 1 | 2 | 3 | 4 | 5;
  date: string; // ISO date
  /** Product family the review is about. Only "bottles" reviews are shown on the site. */
  category: CategoryId;
  /** e.g. "700 מ״ל · ורוד עתיק" — the size is shown on the card as "בקבוק נחושת 700 מ״ל". */
  variant?: string;
  /** Set ONLY for reviews matched to a real paid order. Shows the "רכישה מאומתת" badge. */
  verified?: boolean;
  /** Optional customer photo: a filename inside public/images/reviews/ (e.g. "michal-700.jpg"). */
  image?: string;
  text: string;
}

// Customer reviews supplied by the business (Nov 2026). Only add reviews from
// real customers who agreed to publication; set `verified: true` only when the
// review matches a real order. Names are shown as first name + last initial.
// Photos live in public/images/reviews/.
export const reviews: Review[] = [
  {
    name: "נועה ר.",
    city: "רעננה",
    rating: 5,
    date: "2026-11-28",
    category: "bottles",
    variant: "500 מ״ל",
    image: "500 מל.jpg",
    text: "בקבוק קטן ונוח לתיק. איכותי וסטייל מטורף.",
  },
  {
    name: "אבי א.",
    city: "חיפה",
    rating: 5,
    date: "2026-11-28",
    category: "bottles",
    variant: "700 מ״ל",
    image: "700 מל.jpg",
    text: "הבקבוק פשוט מהמם, מרגישים את האיכות מהרגע הראשון. קניתי לפני חודש ומצטער שלא קניתי 3 כאלו.",
  },
  {
    name: "רותי ק.",
    city: "באר שבע",
    // TODO(reviews): rating not given yet — confirm before publishing.
    rating: 5,
    date: "2026-11-28",
    category: "bottles",
    variant: "950 מ״ל",
    image: "950 מל.jpg",
    text: "כבר תקופה ארוכה שלא מוצאת בקבוק נחושת אמיתי, תודה על שירות מעולה ומשלוח זריז.",
  },
];

/** Reviews shown on the site: copper bottles only, newest first. */
export const bottleReviews: Review[] = reviews
  .filter((r) => r.category === "bottles")
  .sort((a, b) => b.date.localeCompare(a.date));

export function ratingSummary(list: Review[] = bottleReviews) {
  const count = list.length;
  const average = count ? list.reduce((s, r) => s + r.rating, 0) / count : 0;
  return { count, average: Math.round(average * 10) / 10 };
}

/** Reviews for a product page: bottle reviews on bottle pages, none elsewhere. */
export function reviewsFor(category: CategoryId): Review[] {
  return category === "bottles" ? bottleReviews : [];
}

/** "700 מ״ל · ורוד עתיק" → "בקבוק נחושת 700 מ״ל" */
export function bottleLabel(r: Review): string | undefined {
  const size = r.variant?.match(/\d+\s*מ״ל/)?.[0];
  return size ? `בקבוק נחושת ${size}` : undefined;
}
