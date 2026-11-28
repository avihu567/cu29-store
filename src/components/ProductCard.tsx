import Image from "next/image";
import Link from "next/link";
import BrandPlaceholder from "./BrandPlaceholder";
import ProductArt from "./ProductArt";
import { getGallery } from "@/lib/product-images";
import { type GalleryImage, type Product, formatPrice } from "@/lib/products";
import { bottleVariantImages } from "@/lib/variant-images";

/**
 * Product card: square white frame. Bottles show the clean studio photo and
 * cross-fade to the same bottle with its gift box on hover, keyboard focus or
 * press (tap on mobile), with a slight zoom. Other products use gallery
 * images 1 → 2. Falls back to the vector art when there are no photos.
 */
function cardPhotos(product: Product): [GalleryImage?, GalleryImage?] {
  const gallery = getGallery(product);
  if (product.ringColors) {
    const [clean, box] = bottleVariantImages(product.size, product.ringColors[0]);
    return [clean ?? gallery[0], box ?? gallery[1]];
  }
  return [gallery[0], gallery[1]];
}

export default function ProductCard({ product }: { product: Product }) {
  const [main, hover] = cardPhotos(product);

  return (
    <Link
      href={`/product/${product.slug}`}
      className="reveal group block rounded-[var(--radius-card)] [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-copper"
    >
      <div className="relative aspect-square overflow-hidden rounded-[var(--radius-card)] bg-white ring-1 ring-line/60 transition-[box-shadow] duration-500 ease-out group-hover:shadow-[var(--shadow-soft)] group-hover:ring-copper/35">
        {(product.isComingSoon || product.badge) && (
          <span className="absolute start-4 top-4 z-10 rounded-full bg-paper/90 px-3 py-1 text-[11px] tracking-[0.08em] text-copper-deep ring-1 ring-copper/20 backdrop-blur">
            {product.isComingSoon ? "בקרוב בקולקציה" : product.badge}
          </span>
        )}

        {main ? (
          <div className="absolute inset-0 transition-[scale] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] group-focus-visible:scale-[1.03] group-active:scale-[1.03]">
            <Image
              src={main.src}
              alt={main.alt}
              fill
              sizes="(min-width: 1024px) 25vw, 50vw"
              className={`object-contain transition-opacity duration-500 ease-out ${hover ? "group-hover:opacity-0 group-focus-visible:opacity-0 group-active:opacity-0" : ""}`}
            />
            {hover && (
              <Image
                src={hover.src}
                alt=""
                aria-hidden="true"
                fill
                loading="lazy"
                sizes="(min-width: 1024px) 25vw, 50vw"
                className="object-contain opacity-0 transition-opacity duration-500 ease-out group-hover:opacity-100 group-focus-visible:opacity-100 group-active:opacity-100"
              />
            )}
          </div>
        ) : product.isComingSoon ? (
          <BrandPlaceholder />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center p-8 transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]">
            <ProductArt
              variant={product.art}
              className="h-[80%] w-auto drop-shadow-[10px_20px_18px_rgba(91,63,44,0.22)]"
            />
          </div>
        )}

        {/* "View" pill fades up on hover */}
        <span className="absolute inset-x-0 bottom-5 z-10 mx-auto w-fit translate-y-2 rounded-full bg-paper/90 px-5 py-2 text-xs tracking-[0.1em] text-ink opacity-0 shadow-[var(--shadow-soft)] backdrop-blur transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
          לצפייה במוצר
        </span>
      </div>
      <div className="mt-5 flex items-start justify-between gap-3 px-1">
        <div>
          <h3 className="font-serif text-lg leading-snug text-ink transition-colors duration-300 group-hover:text-copper-deep">
            {product.name}
          </h3>
          <p className="text-subtle mt-1.5 text-sm text-stone">{product.subtitle}</p>
        </div>
        <div className="shrink-0 text-end">
          <p className="text-sm text-ink">
            {product.isComingSoon || product.price === undefined
              ? <span className="text-xs tracking-[0.06em] text-copper-deep">השקה בקרוב</span>
              : formatPrice(product.price)}
          </p>
          {product.compareAtPrice && !product.isComingSoon && (
            <p className="text-xs text-stone line-through">{formatPrice(product.compareAtPrice)}</p>
          )}
        </div>
      </div>
    </Link>
  );
}
