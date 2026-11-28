import Image from "next/image";
import { bottleLabel, type Review } from "@/lib/reviews";
import StarRating from "./pdp/StarRating";

const dateFormat = new Intl.DateTimeFormat("he-IL", { month: "long", year: "numeric" });

/**
 * Editorial review card: white, hairline border, copper stars, optional 4:5
 * customer photo (already resolved on the server — undefined = text-only).
 */
export default function ReviewCard({
  review: r,
  imageSrc,
  className = "",
}: {
  review: Review;
  imageSrc?: string;
  className?: string;
}) {
  const label = bottleLabel(r);
  return (
    <figure className={`flex flex-col overflow-hidden rounded-3xl border border-hairline bg-white ${className}`}>
      {imageSrc && (
        <div className="relative aspect-square w-full bg-white">
          <Image
            src={imageSrc}
            alt={`תמונה של ${r.name} עם ${label ?? "בקבוק הנחושת"}`}
            fill
            loading="lazy"
            sizes="(min-width: 768px) 33vw, 85vw"
            className="object-cover"
          />
        </div>
      )}
      <div className="flex flex-1 flex-col p-7">
        <div className="flex items-center justify-between gap-3">
          <StarRating value={r.rating} className="h-3.5 w-3.5" />
          <span className="text-xs text-stone">{dateFormat.format(new Date(r.date))}</span>
        </div>
        <blockquote className="mt-5 flex-1 text-lg leading-8 text-ink">״{r.text}״</blockquote>
        <figcaption className="mt-6 border-t border-hairline pt-4 text-sm">
          <span className="text-ink">{r.name}</span>
          <span className="text-stone"> · {r.city}</span>
          <span className="mt-2 flex flex-wrap items-center gap-2">
            {label && <span className="rounded-full bg-paper px-2.5 py-0.5 text-xs text-ink">{label}</span>}
            {r.verified && (
              <span className="inline-flex items-center gap-1 text-xs text-copper-deep">
                <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="m3.5 8.5 3 3 6-7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                רכישה מאומתת
              </span>
            )}
          </span>
        </figcaption>
      </div>
    </figure>
  );
}
