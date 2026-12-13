import type { Metadata } from "next";
import { Container } from "@/components/ui";
import UnsubscribeButton from "./UnsubscribeButton";

export const metadata: Metadata = {
  title: "הסרה מרשימת התפוצה",
  robots: { index: false, follow: false },
};

/** Opt-out page linked from every marketing email. The removal itself is a button (POST). */
export default function UnsubscribePage() {
  return (
    <Container className="py-16 sm:py-24">
      <div className="mx-auto max-w-md rounded-[var(--radius-card)] bg-paper/80 px-6 py-10 text-center shadow-[var(--shadow-soft)] ring-1 ring-line/60">
        <h1 className="font-serif text-3xl font-light text-ink">הסרה מרשימת התפוצה</h1>
        <p className="mt-4 text-[15px] leading-7 text-stone">
          לחיצה על הכפתור תפסיק את שליחת המיילים השיווקיים והתזכורות מ-CU29 לכתובת הזו. מיילים על הזמנות
          שביצעתם ימשיכו להישלח.
        </p>
        <UnsubscribeButton />
      </div>
    </Container>
  );
}
