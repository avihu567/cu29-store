// schema.org structured data (JSON-LD) for SEO.
import { BUSINESS, INSTAGRAM_URL } from "./business";
import { isPurchasable, type GalleryImage, type Product } from "./products";

/** The live, canonical origin (the bare domain redirects here). */
export const SITE_URL = "https://www.cu29ritual.com";

const cm = (value: number) => ({
  "@type": "QuantitativeValue",
  value,
  unitCode: "CMT", // UN/CEFACT code for centimetre
  unitText: "ס״מ",
});

/**
 * schema.org Product for a product page. Dimensions come from
 * product.dimensions: height → height; the round bottle's diameter → width
 * and depth; volume → additionalProperty.
 * No aggregateRating yet (only a few reviews, supplied by the business).
 */
export function productJsonLd(product: Product, gallery: GalleryImage[]) {
  const url = `${SITE_URL}/product/${product.slug}`;
  const d = product.dimensions;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription,
    sku: product.slug,
    url,
    brand: { "@type": "Brand", name: "CU29" },
    material: "נחושת טהורה 99.9%",
    ...(gallery.length > 0 && { image: gallery.map((img) => `${SITE_URL}${img.src}`) }),
    ...(d && {
      height: cm(d.heightCm),
      width: cm(d.diameterCm),
      depth: cm(d.diameterCm),
      additionalProperty: [
        {
          "@type": "PropertyValue",
          name: "נפח",
          value: d.volumeMl,
          unitCode: "MLT", // millilitre
          unitText: "מ״ל",
        },
        {
          "@type": "PropertyValue",
          name: "קוטר",
          value: d.diameterCm,
          unitCode: "CMT",
          unitText: "ס״מ",
        },
      ],
    }),
    ...(isPurchasable(product) && {
      offers: {
        "@type": "Offer",
        url,
        price: product.price,
        priceCurrency: "ILS",
        availability: "https://schema.org/InStock",
      },
    }),
  };
}

/** schema.org Organization (site-wide): the business behind CU29. */
export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: "CU29",
    legalName: BUSINESS.legalName,
    url: SITE_URL,
    logo: `${SITE_URL}/brand/cu29-mark.png`,
    email: BUSINESS.email,
    telephone: "+972-50-889-8101",
    address: {
      "@type": "PostalAddress",
      streetAddress: "הגדוד השלישי 231",
      addressLocality: "צפת",
      addressCountry: "IL",
    },
    sameAs: [INSTAGRAM_URL],
  };
}

/** schema.org FAQPage — only for Q&A that is visible on the same page. */
export function faqJsonLd(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({
      "@type": "Question",
      name: i.q,
      acceptedAnswer: { "@type": "Answer", text: i.a },
    })),
  };
}

/** Serialize JSON-LD safely for a <script> tag (per the Next.js JSON-LD guide). */
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
