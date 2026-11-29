# BUNON — Design System

**Direction:** premium editorial minimalism + modern fashion commerce.
The storefront should read as a fashion label first and a shop second. Photography leads, type is calm, and colour is restrained.

## 1. Colour

| Token | Hex | Role |
|---|---|---|
| `--color-ivory` | `#F6F3ED` | The primary canvas. Most of the site sits on ivory. |
| `--color-forest` | `#183B32` | Brand identity: announcement bar, primary buttons, the Signature band and the footer. |
| `--color-ink` | `#171A18` | Primary text and secondary button outlines. |
| `--color-stone` | `#E7E0D6` | Quiet surfaces (Craftsmanship band), image placeholders and rules. |
| `--color-brass` | `#B59A70` | Accent only: thin rules, numerals, thread lines and kicker text on forest. Never used for fills or large areas. |
| `--color-white` | `#FFFFFF` | Breathing space (newsletter band, raised surfaces). |

The derived greys (`--color-ink-80`, `--color-ink-60`) keep secondary text above WCAG AA contrast on ivory.

**Brand surfaces.** Any block marked `data-surface="brand"` re-maps the text tokens to ivory and swaps the in-component accent from forest to brass. Shared components such as `ProductCard` and `Price` therefore work on forest without separate variants. Use `--color-forest-fixed` when something must stay forest everywhere, such as a badge laid over a photo.

Gradients are not used, with one exception: a dark scrim under campaign text where it is needed for legibility.

## 2. Typography

- **Manrope** (variable) handles everything functional: navigation, product names, prices, buttons, forms and body copy.
- **Cormorant Garamond** (400/500/italic) is used only for editorial moments: the hero, section titles, statements, collection names and large numerals. Italic picks out a single emotive word, for example *Today.*, *refined* or *Panjabi*.
- **Noto Sans Bengali** (Bengali subset only) renders “বুনন” and the Taka sign ৳. It loads only when those glyphs appear on the page.

The scale is fluid with `clamp()` between 360px and 1440px:

| Class | Use |
|---|---|
| `.t-display-xl` | Hero campaign headline |
| `.t-display-l` | Section statements |
| `.t-display-m` | Section titles |
| `.t-display-s` | Collection / card titles |
| `.t-heading` | UI headings (Manrope 500) |
| `.t-body-l / .t-body / .t-small / .t-caption` | Reading text |
| `.t-label` | Small tracked capitals for kickers and meta |

## 3. Space, grid & layout

- Spacing uses a 4px base, from `--space-1` (4px) to `--space-12` (128px). Section rhythm comes from `--section-y`, which is fluid from 72px to 144px.
- The page uses a 12-column grid (`.grid-12`) with a max content width of 1440px. The fluid `--gutter` runs from 20px to 56px.
- Compositions are deliberately asymmetric: a staggered collection row, an offset inset image in the hero, and a sticky image beside the product grid in the Signature band.
- Radii are square (`--radius-none`). Shadows are reserved for overlays and drawers. Cards have no borders or boxes.

## 4. Product imagery

- Every product card uses a single ratio, **3:4** (`--ratio-product`).
- Every image is referenced from `src/data/images.ts` and carries an `object-position` so the subject stays in frame when cropped.
- While an image loads, a woven stone surface shows in its place.

## 5. Components

| Component | Notes |
|---|---|
| `Wordmark` / `WovenMark` | Temporary identity: two warp and two weft threads that pass over and under each other, rotated into a textile lattice, beside a widely tracked Manrope “BUNON”. |
| `Button` | Variants: `primary`, `secondary`, `dark`, `light`, `outlineLight`. One hover language throughout: a fill sweeps up from the baseline and the arrow nudges forward. |
| `ProductCard` | 3:4 image with a secondary image crossfading on hover and a gentle zoom. Badge, wishlist heart, and a Quick Add panel that adds a size straight to the bag. Below the image: category · fabric, colour dots, name (2-line clamp) and price. |
| `Price` | BDT formatting (`৳3,490`). The original price is shown only when `compareAtPrice > price`. |
| `ProductRail` | Scroll-snap carousel with arrow, keyboard and progress-rule controls. |
| `Drawer`, `SearchOverlay`, `CartDrawer`, `MobileNav` | Accessible overlays: focus moves in, Escape closes, the page behind does not scroll, and focus returns when closed. |
| `Reveal`, `ImageReveal`, `ThreadLines` | The motion primitives (see below). |

## 6. Motion

Motion uses Motion for React (`motion/react`). The timing tokens live in `src/theme/motion.ts` and mirror the CSS tokens.

- **Ease:** “silk”, `cubic-bezier(0.22, 1, 0.36, 1)`, for almost everything.
- **Page load:** the woven mark draws itself and the wordmark letter-spacing settles. In the full-bleed hero, seven forest “warp” strips lift away from the centre outwards, like a loom opening, to reveal the photograph as it settles from a slow zoom. The headline lines then rise through masks.
- **Scroll:** sections fade and rise once. Product grids stagger in. Images use a clip-path curtain reveal. Parallax is subtle: the hero photo drifts while the copy lifts and fades, and the campaign image both scales and widens.
- **Depth:** the hero photo follows the pointer by a few pixels. Layered parallax gives depth elsewhere. There is no WebGL; it would add weight without a clear benefit.
- **Brand motif:** `ThreadLines`, fine brass threads that draw in and drift slowly.
- **Reduced motion:** `<MotionConfig reducedMotion="user">` together with a CSS `prefers-reduced-motion` reset. Parallax and tilt are switched off entirely.

## 7. Accessibility checklist

- Semantic landmarks and a skip link.
- Visible `:focus-visible` rings.
- Tap targets of at least 44px.
- Labelled icon buttons.
- `aria-pressed` on the wishlist button and `aria-expanded` on menus.
- Live regions for the cart count and search results.
- Text contrast at AA or better.

## 8. PWA & Mobile App Shell (`< 768px`)

- **App identity & manifest:** `theme_color` `#183B32` (Forest), `background_color` `#F6F3ED` (Ivory), standalone portrait display, woven lattice + wordmark icons (`192px`, `512px`, `512px` maskable with 64% safe-zone scale, `180px` Apple touch icon), and matching iOS startup splash screens.
- **Viewport breakpoints:**
  - **Desktop (`≥ 1024px`)** and **Tablet (`768–1023px`)** preserve the existing editorial header, mega menu (`≥ 1024px`), drawer menu (`768–1023px`), and layout with no bottom bar.
  - **Mobile (`< 768px`)** switches to a compact sticky top app bar (`56px + env(safe-area-inset-top)` — back button with standalone history fallback on inner pages, centered page title or `Wordmark`, and top-right bag button) paired with a fixed 5-tab bottom navigation bar (`Home`, `Shop`, `Search`, `Wishlist`, `Account`).
- **Bottom navigation (`MobileBottomNav`):** Ivory surface (`rgb(246 243 237 / 0.96)` + blur), hairline `--color-stone` top rule, `60px + env(safe-area-inset-bottom)`, `≥ 48px` tap targets, and active `--color-forest` tab state with Motion `layoutId` indicator. Automatically hides on `/checkout`, when text inputs/virtual keyboards are active, when drawers/modals/sheets are open, and on downward scroll, updating `--mobile-nav-offset` so sticky product bars and toasts adjust smoothly.
- **Bottom sheets (`BottomSheet`):** Below `768px`, Cart, Filters, Sort, Size Selector, Size Guide, and PWA install prompts use swipe-to-close bottom sheets with a centered drag handle, focus trap, and `env(safe-area-inset-bottom)` clearance.
- **Native feel:** Per-tab scroll position preservation, subtle route fade transitions, `overscroll-behavior-y` containment, `touch-action: manipulation`, `-webkit-tap-highlight-color: transparent`, `user-select: none` scoped strictly to UI chrome, stone shimmer skeletons (`ProductGridSkeleton`), optional `12ms` haptic feedback on add-to-cart, and full `prefers-reduced-motion` support.
