import Link from "next/link";
import type { FaqItem } from "@/lib/faq";
import { faqJsonLd, jsonLdString } from "@/lib/structured-data";

/**
 * Compact editorial FAQ: native <details> accordion (keyboard and screen-reader
 * friendly, works without JS), heading in the display face via the global h2
 * rule, answers in Rubik. Emits FAQPage schema for exactly the visible Q&A.
 */
export default function FaqSection({
  items,
  title = "שאלות נפוצות",
  intro,
  className = "",
}: {
  items: FaqItem[];
  title?: string;
  intro?: string;
  className?: string;
}) {
  return (
    <section aria-labelledby="faq-title" className={`py-20 sm:py-28 ${className}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(faqJsonLd(items)) }} />
      <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-8 lg:grid-cols-[1fr_1.6fr] lg:gap-16 lg:px-10">
        <div>
          <h2 id="faq-title" className="text-3xl text-ink sm:text-4xl">
            {title}
          </h2>
          {intro && <p className="mt-4 max-w-sm text-[15px] leading-7 text-stone">{intro}</p>}
        </div>
        <div className="divide-y divide-hairline rounded-3xl border border-hairline bg-white px-6 sm:px-8">
          {items.map((item) => (
            <details key={item.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[17px] font-medium text-ink [&::-webkit-details-marker]:hidden">
                {item.q}
                <span
                  aria-hidden="true"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-hairline text-copper transition-transform duration-300 group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-3 max-w-prose text-[15px] leading-7 text-stone">
                {item.a}
                {item.href && (
                  <>
                    {" "}
                    <Link href={item.href} className="text-copper-deep underline underline-offset-4">
                      לפרטים נוספים
                    </Link>
                  </>
                )}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
