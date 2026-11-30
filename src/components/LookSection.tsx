import Image from "next/image";
import Link from "next/link";
import { LOOKS, lookHref } from "@/lib/looks";
import { Container, SectionHeading } from "./ui";

/**
 * Homepage "choose your look": three ring + sleeve pairings. Each card opens
 * the 700 ml bottle with those colors already selected.
 * Mobile: horizontal swipe; desktop: three columns.
 */
export default function LookSection() {
  return (
    <section aria-labelledby="looks-title" className="pb-28 sm:pb-40">
      <Container>
        <div id="looks-title">
          <SectionHeading
            title="בחרו את הלוק שלכם"
            intro="נחושת אחת, כמה מצבי רוח. התאימו טבעת ושרוול לסגנון שלכם."
          />
        </div>
        <ul className="-mx-5 mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0">
          {LOOKS.map((look) => (
            <li key={look.id} className="w-[78%] shrink-0 snap-start md:w-auto">
              <Link
                href={lookHref(look)}
                className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-hairline bg-white transition-shadow duration-300 hover:shadow-[var(--shadow-soft)]"
              >
                <div className="relative aspect-square bg-white">
                  <Image
                    src={look.image.src}
                    alt={look.image.alt}
                    fill
                    sizes="(min-width: 768px) 30vw, 78vw"
                    className="object-contain p-2 transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                  {look.ringImage && (
                    <span className="absolute bottom-3 start-3 flex flex-col items-center gap-1">
                      <span className="relative block h-20 w-20 overflow-hidden rounded-full bg-white shadow-[var(--shadow-soft)] ring-1 ring-hairline sm:h-24 sm:w-24">
                        <Image src={look.ringImage.src} alt={look.ringImage.alt} fill sizes="96px" className="object-contain p-2" />
                      </span>
                      <span className="text-[11px] text-stone">+ הטבעת</span>
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col border-t border-hairline px-6 py-5">
                  <h3 className="font-heading text-2xl text-ink" dir="ltr" style={{ textAlign: "right" }}>
                    {look.name}
                  </h3>
                  <p className="mt-1.5 text-[15px] leading-6 text-ink/80">{look.line}</p>
                  <p className="mt-3 text-xs text-stone">{look.pairing}</p>
                  <span className="mt-4 text-sm text-copper-deep underline-offset-4 group-hover:underline">
                    לבקבוק 700 מ״ל בלוק הזה
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
