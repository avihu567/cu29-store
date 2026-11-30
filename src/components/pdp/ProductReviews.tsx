import { ratingSummary, reviewsFor } from "@/lib/reviews";
import { reviewImageSrc } from "@/lib/review-images";
import ReviewCard from "../ReviewCard";
import type { CategoryId } from "@/lib/products";
import ReviewForm from "./ReviewForm";
import UgcGallery from "./UgcGallery";
import UgcInvite from "../UgcInvite";
import StarRating from "./StarRating";

export default function ProductReviews({
  category,
  productName,
}: {
  category: CategoryId;
  productName: string;
}) {
  const list = reviewsFor(category);
  const { average, count } = ratingSummary(list);
  const distribution = [5, 4, 3, 2, 1].map((star) => ({
    star,
    n: list.filter((r) => r.rating === star).length,
  }));

  return (
    <section id="reviews" className="scroll-mt-32 bg-cream/60 py-24 sm:py-36">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_2fr] lg:gap-20 lg:px-8">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <p className="text-xs tracking-[0.28em] text-copper-deep" dir="ltr" style={{ textAlign: "right" }}>
            REVIEWS
          </p>
          <h2 className="mt-5 font-serif text-3xl font-light text-ink sm:text-4xl">הטקס שלכם</h2>
          <p className="mt-4 text-[15px] leading-7 text-stone">
            <UgcInvite />
          </p>

          {count > 0 && (
          <>
          <div className="mt-8 flex items-end gap-4">
            <span className="text-6xl font-serif font-light text-ink" dir="ltr">{average.toFixed(1)}</span>
            <div className="pb-2">
              <StarRating value={average} className="h-5 w-5" />
              <p className="mt-1 text-sm text-stone">מבוסס על {count} ביקורות</p>
            </div>
          </div>

          <ul className="mt-6 space-y-2">
            {distribution.map(({ star, n }) => (
              <li key={star} className="flex items-center gap-3 text-xs text-stone">
                <span className="w-3" dir="ltr">{star}</span>
                <span className="h-1 flex-1 overflow-hidden rounded-full bg-stone-muted/60">
                  <span
                    className="block h-full rounded-full bg-copper"
                    style={{ width: `${count ? (n / count) * 100 : 0}%` }}
                  />
                </span>
                <span className="w-4 text-end">{n}</span>
              </li>
            ))}
          </ul>
          </>
          )}

          <ReviewForm productName={productName} />
        </div>

        {count > 0 ? (
          <ul className="grid gap-4 sm:grid-cols-2">
            {list.map((r) => (
              <li key={r.name + r.date} className="flex">
                <ReviewCard review={r} imageSrc={reviewImageSrc(r.image)} className="w-full" />
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex items-center justify-center rounded-3xl border border-hairline bg-white p-10 text-center text-stone">
            עדיין אין חוות דעת על המוצר הזה. רכשתם? נשמח לשמוע איך היה.
          </div>
        )}
      </div>
      <UgcGallery productName={productName} />
    </section>
  );
}
