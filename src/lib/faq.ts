// Buyer FAQ shown on the homepage and bottle pages (and as FAQPage schema).
// Answers are built from the catalog and shipping constants so prices and
// sizes never go stale. Wellness wording only — no medical claims.
import { GIFT_SLEEVE_THRESHOLD, RING_PRICE, SLEEVE_BUMP_PRICE, SLEEVE_PRICE } from "./offers";
import { formatPrice, getProduct } from "./products";
import { DELIVERY_TIME, FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from "./shipping";

export interface FaqItem {
  q: string;
  a: string;
  /** Optional page with the full details. */
  href?: string;
}

function sizesAnswer(): string {
  const rows = ["copper-bottle-500ml", "copper-bottle-700ml", "copper-bottle-950ml"].flatMap((slug) => {
    const p = getProduct(slug);
    if (!p?.dimensions || p.price === undefined) return [];
    const d = p.dimensions;
    return [`${d.volumeMl} מ״ל – גובה ${d.heightCm} ס״מ, קוטר ${d.diameterCm} ס״מ, ${formatPrice(p.price)}`];
  });
  return `${rows.join("; ")}. כל בקבוק מגיע עם טבעת נשיאה מסיליקון במתנה (פחם או ורוד עתיק, בשווי ${formatPrice(RING_PRICE)}). שרוול קירור תואם מידה עולה ${formatPrice(SLEEVE_PRICE)}, או ${formatPrice(SLEEVE_BUMP_PRICE)} בקנייה יחד עם בקבוק, וניתן במתנה בהזמנה מעל ${formatPrice(GIFT_SLEEVE_THRESHOLD)}.`;
}

export function buyerFaq(): FaqItem[] {
  return [
    {
      q: "ממה עשוי הבקבוק?",
      a: "מנחושת טהורה 99.9%, ללא ציפוי פנימי, ללא לכה וללא סגסוגות – המים נמצאים במגע ישיר עם הנחושת. כל בקבוק מיוצר ומלוטש בעבודת יד, ולכן סימני עבודה קלים ושינויי גוון עדינים הם טבעיים.",
    },
    {
      q: "איך משתמשים בבקבוק?",
      a: "ממלאים מים קרים או בטמפרטורת החדר בערב, משאירים 6–8 שעות, ושותים את הכוס הראשונה בבוקר. הבקבוק מיועד למים בלבד – לא למשקאות חמים, מוגזים או חומציים (כמו מיץ או מים עם לימון). מומלץ לשטוף במים לפני השימוש הראשון.",
      href: "/ritual#usage",
    },
    {
      q: "איך מנקים ושומרים על הברק?",
      a: "שטיפה ידנית עדינה בלבד – לא במדיח כלים, במיקרוגל או במקפיא. להחזרת הברק משפשפים בעדינות עם חצי לימון ומעט מלח גס, שוטפים במים ומייבשים. התכהות טבעית (פטינה) היא סימן לנחושת טהורה ואמיתית, ואינה פגם.",
      href: "/ritual#care",
    },
    {
      q: "אילו גדלים יש ומה המידות?",
      a: sizesAnswer(),
    },
    {
      q: "כמה זמן לוקח המשלוח ומה העלות?",
      a: `${DELIVERY_TIME}, עד הבית או לנקודת חלוקה בכל הארץ (אין איסוף עצמי). המשלוח עולה ${formatPrice(SHIPPING_FEE)}, ובהזמנה מעל ${formatPrice(FREE_SHIPPING_THRESHOLD - 1)} הוא חינם.`,
      href: "/shipping",
    },
    {
      q: "אפשר להחזיר או לבטל?",
      a: "כן. ניתן לבטל עסקה תוך 14 ימים מיום קבלת המוצר, לפי חוק הגנת הצרכן. מאחר שמדובר בכלי שתייה אישי, החזרה של מוצר שאינו פגום אפשרית רק באריזה המקורית הסגורה, ללא שימוש וללא שמולא בנוזל. מוצר פגום – תמיד מוחלף או מוחזר.",
      href: "/returns",
    },
  ];
}
