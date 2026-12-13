import { Suspense } from "react";
import type { Metadata } from "next";
import { Cormorant_Garamond, Frank_Ruhl_Libre, Rubik } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import AccessibilityWidget from "@/components/AccessibilityWidget";
import GoogleTag from "@/components/analytics/GoogleTag";
import MetaPixel from "@/components/analytics/MetaPixel";
import NewsletterPopup from "@/components/NewsletterPopup";
import { SITE_URL, jsonLdString, organizationJsonLd } from "@/lib/structured-data";
import "./globals.css";

// Body & UI typeface: Rubik — body copy, descriptions, navigation, pills, buttons.
const rubik = Rubik({
  variable: "--font-rubik",
  subsets: ["hebrew", "latin"],
  weight: ["300", "400", "500", "600"],
});

// Editorial display: Frank Ruhl Libre — h1, h2 and pull-quotes only.
const frankRuhl = Frank_Ruhl_Libre({
  variable: "--font-frank",
  subsets: ["hebrew", "latin"],
  weight: ["400", "500", "700"],
});

// Accent only: the English brand line "Pure Flow. Pure Metal." (font-display).
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400"],
  style: ["normal", "italic"],
});

const DESCRIPTION =
  "CU29 – בקבוקי מים מנחושת טהורה 99.9% בעבודת יד (500, 700 ו-950 מ״ל), טבעות נשיאה מסיליקון ושרוולי קירור. משלוח עד הבית בכל הארץ. Pure Flow. Pure Metal.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "CU29 | נחושת טהורה לחיים בריאים",
    template: "%s | CU29",
  },
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: "CU29",
    locale: "he_IL",
    title: "CU29 | בקבוקי נחושת טהורה 99.9%",
    description: DESCRIPTION,
  },
  twitter: { card: "summary_large_image" },
  // Meta Business: proves cu29ritual.com belongs to the CU29 business portfolio.
  other: { "facebook-domain-verification": "fhz1z5b7q1e6wwb8qxgs755eqa0i5r" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="he"
      dir="rtl"
      className={`${rubik.variable} ${frankRuhl.variable} ${cormorant.variable} h-full`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <WhatsAppFloat />
        <AccessibilityWidget />
        {/* usePathname needs a Suspense boundary with Cache Components */}
        <Suspense fallback={null}>
          <NewsletterPopup />
        </Suspense>
        <MetaPixel />
        <GoogleTag />
        <Analytics />
        {/* schema.org Organization (site-wide) */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString(organizationJsonLd()) }}
        />
      </body>
    </html>
  );
}
