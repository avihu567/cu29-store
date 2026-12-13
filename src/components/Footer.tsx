import Link from "next/link";
import BrandMark from "./BrandMark";
import NewsletterSignup, { NEWSLETTER_OFFER } from "./NewsletterSignup";
import OrganicDivider from "./OrganicDivider";
import { POLICY_LINKS } from "./legal/LegalPage";
import { BUSINESS, INSTAGRAM_HANDLE, INSTAGRAM_URL, MEDICAL_DISCLAIMER, SUPPORT_WHATSAPP_URL } from "@/lib/business";
import { InstagramIcon } from "./icons";
import { categories } from "@/lib/products";

const columns = [
  {
    title: "הטקס",
    links: [
      { href: "/ritual#ayurveda", label: "תורת האיורוודה" },
      { href: "/ritual#copper", label: "כוחה של הנחושת" },
      { href: "/ritual#care", label: "ניקוי ותחזוקה" },
      { href: "/ritual#usage", label: "הוראות שימוש" },
    ],
  },
  {
    title: "חנות",
    links: categories.map((c) => ({ href: `/shop#${c.id}`, label: c.name })),
  },
  {
    title: "הסיפור שלנו",
    links: [
      { href: "/our-story", label: "הסיפור והחזון" },
      { href: "/contact", label: "צור קשר" },
      { href: "/cart", label: "סל קניות" },
    ],
  },
  {
    title: "מידע ומדיניות",
    links: POLICY_LINKS,
  },
];

export default function Footer() {
  return (
    <footer className="mt-auto rounded-t-[2.5rem] bg-bar text-ink/85">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 px-5 pb-10 pt-16 sm:flex-row sm:px-8 lg:px-10">
        <p className="font-display text-center text-4xl text-ink sm:text-start sm:text-6xl" dir="ltr">
          Pure Flow. <span className="text-copper-dark">Pure Metal.</span>
        </p>
        <BrandMark logo="mark" className="h-16 text-ink sm:h-20" />
      </div>
      {/* Newsletter: 10% welcome offer (code sent only to subscribers) */}
      <section aria-labelledby="footer-newsletter" className="mx-auto max-w-7xl px-5 pb-12 sm:px-8 lg:px-10">
        <div className="grid items-center gap-5 rounded-[var(--radius-card)] bg-paper/70 px-5 py-7 ring-1 ring-line/60 sm:px-8 md:grid-cols-[1fr_1.1fr] md:gap-10">
          <div>
            <h2 id="footer-newsletter" className="text-2xl text-ink sm:text-3xl">
              {NEWSLETTER_OFFER}
            </h2>
            <p className="mt-2 text-sm text-stone">השראה לטקס הבוקר, טיפים לשמירה על הנחושת והטבות לחברי הרשימה.</p>
          </div>
          <NewsletterSignup source="footer" />
        </div>
      </section>
      <OrganicDivider mark={false} className="mx-auto max-w-7xl px-5" />
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr_1.15fr] lg:px-10">
        <div className="space-y-5">
          <p className="max-w-xs text-sm leading-7">
            כלים מנחושת טהורה 99.9%, בהשראת המסורת האיורוודית.
          </p>
          <ul className="space-y-2 text-sm">
            <li>
              <a href={`mailto:${BUSINESS.email}`} className="hover:text-copper-dark" dir="ltr">
                {BUSINESS.email}
              </a>
            </li>
            <li>
              <a href={SUPPORT_WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="hover:text-copper-dark">
                טלפון / וואטסאפ: <span dir="ltr">{BUSINESS.whatsapp}</span>
              </a>
            </li>
            <li>{BUSINESS.hours}</li>
          </ul>
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="CU29 באינסטגרם (נפתח בחלון חדש)"
            className="inline-flex items-center gap-2 text-sm font-medium text-ink transition-colors hover:text-copper-dark"
          >
            <InstagramIcon className="h-5 w-5" />
            <span dir="ltr">{INSTAGRAM_HANDLE}</span>
          </a>
        </div>

        {columns.map((col) => (
          <div key={col.title}>
            <h3 className="mb-5 text-xs tracking-[0.25em] font-medium text-ink">{col.title}</h3>
            <ul className="space-y-3 text-sm">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="link-underline hover:text-copper-dark">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-ink/15">
        <div className="mx-auto max-w-7xl space-y-3 px-5 py-7 text-center text-xs leading-6 text-ink/80 sm:px-8 lg:px-10">
          <p>
            {BUSINESS.brand} – {BUSINESS.legalName}, {BUSINESS.idLabel} {BUSINESS.id} | {BUSINESS.address} |{" "}
            <a href={`mailto:${BUSINESS.email}`} className="hover:text-copper-dark" dir="ltr">
              {BUSINESS.email}
            </a>{" "}
            | <span dir="ltr">{BUSINESS.phone}</span>
          </p>
          <p className="mx-auto max-w-3xl text-ink/80">
            <span className="text-ink">גילוי נאות: </span>
            {MEDICAL_DISCLAIMER}
          </p>
          <p className="text-ink/80">משלוחים בלבד – אין איסוף עצמי ואין קבלת קהל בכתובת העסק. © CU29. כל הזכויות שמורות.</p>
        </div>
      </div>
    </footer>
  );
}
