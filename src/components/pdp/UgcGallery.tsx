import Image from "next/image";
import { getProductImages } from "@/lib/product-images";
import { whatsappLink } from "@/lib/products";
import { WhatsAppIcon } from "../icons";

const HASHTAG = "#CU29Ritual";

/**
 * Customer photos (UGC). Drop approved photos into /public/products/ugc/ —
 * they appear here automatically. With no photos yet, only the heading and the
 * share button show (never an empty grid).
 */
export default function UgcGallery({ productName }: { productName: string }) {
  const photos = getProductImages("ugc").slice(0, 7);
  const shareHref = whatsappLink(`שלום CU29, אני רוצה לשתף תמונה של הטקס שלי עם ${productName} ${HASHTAG}`);

  const button = (
    <a
      href={shareHref}
      target="_blank"
      rel="noopener noreferrer"
      className="btn-copper inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm"
    >
      <WhatsAppIcon className="h-4 w-4" />
      שליחת תמונה
    </a>
  );

  return (
    <div className="mx-auto mt-20 max-w-7xl px-5 sm:px-8 lg:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs tracking-[0.28em] text-copper-deep" dir="ltr" style={{ textAlign: "right" }}>
            {HASHTAG}
          </p>
          <h3 className="mt-3 font-serif text-2xl font-light text-ink sm:text-3xl">שתפו את הטקס שלכם</h3>
        </div>
        {photos.length === 0 && button}
      </div>

      {photos.length > 0 && (
        <div className="mt-8 flex snap-x gap-3 overflow-x-auto pb-2">
          {photos.map((src, i) => (
            <div key={src} className="relative aspect-square w-44 shrink-0 snap-start overflow-hidden rounded-3xl bg-sand sm:w-56">
              <Image src={src} alt={`תמונת לקוח ${i + 1}`} fill sizes="224px" className="object-cover" />
            </div>
          ))}
          <div className="flex aspect-square w-44 shrink-0 snap-start flex-col justify-between rounded-3xl border border-dashed border-copper/40 bg-paper p-6 sm:w-56">
            <p className="text-sm leading-6 text-stone">צלמו את רגע הבוקר שלכם עם הנחושת ושלחו לנו.</p>
            {button}
          </div>
        </div>
      )}
    </div>
  );
}
