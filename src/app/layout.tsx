import type { Metadata } from "next";
import { Cormorant_Garamond, Frank_Ruhl_Libre, Rubik } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import AccessibilityWidget from "@/components/AccessibilityWidget";
import MetaPixel from "@/components/analytics/MetaPixel";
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

export const metadata: Metadata = {
  title: {
    default: "CU29 | נחושת טהורה לחיים בריאים",
    template: "%s | CU29",
  },
  description:
    "CU29 – בקבוקי מים, כלי הגשה ותכשיטים מנחושת טהורה 99.9%. Pure Flow. Pure Metal.",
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
        <MetaPixel />
      </body>
    </html>
  );
}
