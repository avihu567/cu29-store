// Server-only (node:fs): resolves a review's photo inside public/images/reviews/.
// Returns undefined when no photo is set or the file is missing, so the card
// renders text-only — never a broken image.
import fs from "node:fs";
import path from "node:path";

const DIR = path.join(process.cwd(), "public", "images", "reviews");
const IMAGE = /\.(jpe?g|png|webp|avif)$/i;

export function reviewImageSrc(file: string | undefined): string | undefined {
  if (!file || !IMAGE.test(file) || file.includes("/") || file.includes("\\")) return undefined;
  return fs.existsSync(path.join(DIR, file)) ? `/images/reviews/${encodeURIComponent(file)}` : undefined;
}
