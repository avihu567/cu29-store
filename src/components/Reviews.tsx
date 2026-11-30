import StarRating from "./pdp/StarRating";
import ReviewCard from "./ReviewCard";
import { Container, SectionHeading } from "./ui";
import { bottleReviews, ratingSummary } from "@/lib/reviews";
import { reviewImageSrc } from "@/lib/review-images";
import UgcInvite from "./UgcInvite";

/** Homepage reviews (copper bottles only). Hidden when there are none. */
export default function Reviews() {
  const list = bottleReviews.slice(0, 6);
  if (list.length === 0) return null;
  const { average, count } = ratingSummary();

  return (
    <section className="bg-paper py-24 sm:py-32">
      <Container>
        <SectionHeading center eyebrow="מה אומרים עלינו" title="הטקס שלכם" intro={<UgcInvite />} />
        <div className="mt-6 flex items-center justify-center gap-3 text-sm text-stone">
          <StarRating value={average} />
          <span>
            {average.toFixed(1)} מתוך 5 · {count} ביקורות
          </span>
        </div>
        {/* Mobile: horizontal swipe; desktop: grid */}
        <div className="-mx-5 mt-14 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0">
          {list.map((r) => (
            <ReviewCard
              key={r.name + r.date}
              review={r}
              imageSrc={reviewImageSrc(r.image)}
              className="w-[85%] shrink-0 snap-start md:w-auto"
            />
          ))}
        </div>
      </Container>
    </section>
  );
}
