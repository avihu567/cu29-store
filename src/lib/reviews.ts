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

// TODO(reviews): SAMPLE DATA — replace with real customer reviews before
// relying on them. Never mark a review `verified: true` unless it matches a
// real order, and never add invented reviews. Only bottle reviews are shown.
export const reviews: Review[] = [
  {
    name: "מיכל ר.",
    city: "תל אביב",
    rating: 5,
    date: "2026-10-28",
    category: "bottles",
    variant: "700 מ״ל · ורוד עתיק",
    text: "הבקבוק פשוט מהמם, מרגישים את האיכות מהרגע הראשון. התחלתי את טקס הבוקר לפני חודשיים ואני כבר לא מוותרת עליו.",
  },
  {
    name: "נועה ל.",
    city: "ירושלים",
    rating: 5,
    date: "2026-10-12",
    category: "bottles",
    variant: "950 מ״ל · פחם",
    text: "חיפשתי הרבה זמן בקבוק נחושת אמיתי בלי ציפוי פנימי. סוף סוף מצאתי. המים מקבלים טעם נקי ורך.",
  },
  {
    name: "דנה כ.",
    city: "רעננה",
    rating: 4,
    date: "2026-09-18",
    category: "bottles",
    variant: "500 מ״ל · ורוד עתיק",
    text: "בקבוק קטן ונוח לתיק. טבעת הסיליקון בצבע ורוד עתיק יפהפייה. הורדתי כוכב רק כי הייתי שמחה לעוד צבעים.",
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
