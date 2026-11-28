---
name: cu29-brand-design
description: CU29 brand design system for cu29ritual.com (Hebrew RTL pure-copper drinkware store). Use for ANY visual, layout, typography, motion or UI-copy work on this site — new sections, pages, components, emails or redesigns. Combines Anthropic's frontend-design principles with CU29's fixed palette, tokens and constraints.
---

# CU29 brand design

Always apply this together with the `frontend-design` skill (in `.claude/skills/frontend-design/`). That skill gives the method (plan → review against the brief → build → critique) and the anti-generic rules; this one pins the brand decisions that are **not** up for reinvention. Where they conflict, the CU29 brand rules below win — the frontend-design skill itself says the brief's own words always win.

## Subject, audience, job

- **Subject:** handmade 99.9% pure-copper water bottles (500 / 700 / 950 ml), silicone carry rings, cooling sleeves; later vessels, cups, bracelets. Inspired by the Ayurvedic *Tamra Jal* ritual: fill in the evening, let the water rest overnight, drink in the morning.
- **Audience:** Israeli, Hebrew-speaking, wellness-minded adults buying for themselves or as a gift; mostly on mobile.
- **Primary job of every page:** make the product and its ritual tangible, then make buying effortless.

## Fixed palette (do not substitute)

| Role | Hex | Tailwind token today | Use |
|---|---|---|---|
| Canvas | `#FBF9F7` | `paper` | Page and section backgrounds |
| Product surface | `#FFFFFF` | `ivory` / `white` | Product cards, photo frames, gallery, cart thumbnails — studio photos are shot on white and must sit on pure white |
| Typography | `#4A3226` | `ink` | Headings and body; muted text = `stone` (`#6E5B51`, ink at 80%) |
| Copper accent | `#B5785C` | `copper` (hover `copper-deep` `#9E6348`) | Small highlights, icons, badges, progress, focus — accent, not decoration |
| Conversion CTA | `#141414` | add `--color-action: #141414` (hover `#1E3A2F`) | Only the primary buy actions (add to cart, go to checkout, choose your bottle) and the selected variant pill, white text |

Supporting tints already in `src/app/globals.css` (clay `#C99E8E` tints: `cream`, `sand`, `line`…) are for quiet surfaces and hairlines only.

Notes:
- Define colors as tokens in the `@theme` block of `src/app/globals.css` and use the token classes — never hard-code hex in components. The accessibility widget's high-contrast mode overrides these tokens, so hard-coded colors break it.
- The CU29 palette (warm off-white + copper) sits close to the "warm cream + clay accent" cluster that the frontend-design skill flags as generic. It is the brand, so keep it — and earn distinctiveness elsewhere (see below), not by adding colors.
- `#141414` is on that skill's "tinted near-black" list too; here it is a deliberate brand choice. Use it only for conversion actions so it keeps its pull.

## Typography

- Hebrew-first, RTL. **Brand standard pairing (loaded with `next/font/google` in `src/app/layout.tsx`):**
  - **Frank Ruhl Libre** (400 / 500 / 700) — editorial display: `h1`, `h2`, section titles and pull-quotes (`blockquote`) only. Token `--font-heading`; applied by the element rule in `src/app/globals.css` with `letter-spacing: -0.015em`. Never enable discretionary ligatures (`dlig` joins Hebrew letters such as א+ל) and never use italic on Hebrew (no true italic exists — `font-synthesis: none` is set).
  - **Rubik** (300 / 400 / 500 / 600) — everything else: body copy, product descriptions, `h3` and smaller headings, navigation, pills, prices, buttons, forms (`font-sans`; `font-serif` currently also maps to Rubik).
  - **Cormorant Garamond** (`font-display`, Latin only) — the English brand line "Pure Flow. Pure Metal." and the `CU29` wordmark text, always `dir="ltr"` with light tracking.
  - Do not add another family. To change a role, change it in `layout.tsx` and the `@theme` tokens, site-wide.
- Set a clear scale (display / h2 / h3 / body / small) and keep it; Hebrew needs no letter-spacing on body text and only light tracking on headings.
- Line length under ~70 Hebrew characters for body copy.
- From frontend-design, avoid in **new** work: coloring/bolding a single word in a headline, ALL-CAPS or widely tracked eyebrow labels above every heading, `A · B · C` meta strings, arrows appended to button text, numbered 01/02/03 markers unless the content is truly a sequence (the evening → night → morning ritual *is* a sequence). Existing sections use some of these; don't add more, and remove them when you redesign that section.

## Where CU29's distinctiveness comes from

Spend the boldness in one place per page, drawn from the subject:
- **The material:** real brushed copper — the studio photography in `public/images/products/` (white background, `object-contain`, never cropped, never edited or recolored), patina as a feature, the engraved CU29 mark.
- **The ritual's time:** evening → night → morning; the 6–8 hour rest. This is the brand's natural sequence and its best story device.
- **The gift:** the free silicone ring (פחם / ורוד עתיק) and the box "THE CU RITUAL".
Everything around that one element stays quiet: generous whitespace on `#FBF9F7`, white product frames, hairline structure only where it carries information.

## Motion

- One orchestrated moment per page at most (e.g. the hero reveal). No fade-up on every section, no hover animation on every card.
- Motion that answers an action is welcome: gallery photo swap, cart updates, accordion open.
- Always respect `prefers-reduced-motion` and the widget's `.a11y-no-motion` class (`src/app/globals.css`).

## Layout & components

- RTL: use logical properties (`ms-/me-/ps-/pe-/start-/end-`), never left/right.
- Product photos: white frame, `object-contain`, `next/image`, correct variant via `src/lib/variant-images.ts` (size × ring color × sleeve color). Cart, checkout and gallery must always show the exact selected variant.
- Mobile first; test at 375 px with no horizontal scroll; keep clear of the floating WhatsApp button (bottom start), the accessibility tab (side end) and the product page's sticky buy bar.
- Visible keyboard focus, labelled controls, real `<button>`/`<a>` semantics.

## Copy (Hebrew)

- Plain, warm, specific; active voice; sentence case. A CTA says exactly what happens ("הוספה לסל", "מעבר לתשלום"), and the result echoes it ("נוסף לסל").
- Prices as `₪119`; shipping rule is free from ₪250 (may be written "מעל ₪249").
- Wellness, never medical: no claims that copper water treats, cures or prevents anything (the site carries a medical disclaimer).
- Errors say what happened and how to fix it; empty states invite the next action.

## Hard constraints (never break while designing)

- Legal pages text (`src/components/legal/terms-content.tsx`, accessibility, privacy, returns, cancel-order) is not reworded for style — formatting only.
- Business details come from `src/lib/business.ts`; WhatsApp ordering number stays 050-889-8101; legal/footer phone 050-307-7101.
- Don't break: checkout + PayPal, Supabase orders/inventory/waitlist, Resend emails, Meta Pixel events, admin, cart pricing rules (`src/lib/pricing.ts`), the accessibility widget.
- Never edit, crop or recolor the user's product photos; copy them into `public/` with ASCII names.

## Process for CU29 work

1. Write the compact plan the frontend-design skill asks for (palette = the table above; type; ASCII wireframe; the one bold element and why it comes from copper / the ritual / the gift).
2. Review it: would this layout appear for any other wellness brand? If yes, change it and say what changed.
3. Build with tokens; run `npx tsc --noEmit`, `npx eslint`, `npm run build`.
4. Critique in the browser preview (desktop and 375 px, high-contrast mode on), remove one accessory, then hand over.
5. The site owner approves publishing ("Publish to GitHub?") before any commit or push.
