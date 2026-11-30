import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "@/lib/business";

/** Subtitle of the reviews sections: invite buyers to share their morning ritual. */
export default function UgcInvite() {
  return (
    <>
      קניתם? צלמו את רגע הבוקר שלכם עם CU29, תייגו{" "}
      <a
        href={INSTAGRAM_URL}
        target="_blank"
        rel="noopener noreferrer"
        dir="ltr"
        className="text-copper-deep underline underline-offset-4"
      >
        {INSTAGRAM_HANDLE}
      </a>{" "}
      ו-<span dir="ltr">#CU29Ritual</span> – ונפרסם את הנבחרים כאן.
    </>
  );
}
