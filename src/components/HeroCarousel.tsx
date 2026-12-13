"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { GalleryImage } from "@/lib/products";

const INTERVAL_MS = 5000;

/**
 * Homepage hero carousel: studio photos on white (object-contain, never
 * cropped), cross-fading every few seconds. Pauses on hover/focus, offers
 * dots for manual control, and doesn't auto-rotate for people who prefer
 * reduced motion (system setting or the accessibility widget).
 */
export default function HeroCarousel({ slides }: { slides: GalleryImage[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    const reduced =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.classList.contains("a11y-no-motion");
    if (reduced) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % slides.length), INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  return (
    <div
      className="absolute inset-0"
      role="region"
      aria-roledescription="קרוסלה"
      aria-label="תמונות הקולקציה"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {slides.map((slide, i) => (
        <div
          key={slide.src}
          className={`absolute inset-0 transition-opacity duration-1000 ease-out ${i === index ? "opacity-100" : "opacity-0"}`}
          aria-hidden={i !== index}
        >
          <Image
            src={slide.src}
            alt={slide.alt}
            fill
            priority={i === 0}
            // All slides load up front, so a cross-fade never lands on a blank frame.
            loading={i === 0 ? undefined : "eager"}
            sizes="(min-width: 1024px) 45vw, 90vw"
            className="object-contain p-3 sm:p-5"
          />
        </div>
      ))}

      {slides.length > 1 && (
        <div className="absolute inset-x-0 bottom-2.5 flex justify-center gap-1.5 sm:bottom-4">
          {slides.map((slide, i) => (
            <button
              key={slide.src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`תמונה ${i + 1} מתוך ${slides.length}`}
              aria-current={i === index}
              className="flex h-6 w-6 items-center justify-center"
            >
              <span
                className={`block h-1.5 rounded-full transition-all duration-300 ${
                  i === index ? "w-5 bg-copper" : "w-1.5 bg-stone-muted"
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
