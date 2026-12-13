# BUNON — Storefront + Admin Dashboard (Supabase)

> **বাংলা সেটআপ গাইড: [GUIDE-BN.md](GUIDE-BN.md)** — Supabase, লোকাল রান, GitHub ও Vercel ধাপে ধাপে।

- `/` storefront (React + Vite) · `/admin/` admin dashboard (login with Supabase Auth)
- Content, products, offers, popup and orders live in Supabase (`supabase/supabase.sql`).
- Without `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` in `.env`, both run on bundled demo data.


React + Vite + TypeScript storefront for **BUNON (বুনন)**: premium men's Panjabi from Bangladesh. *Woven with Intention.*

> Cash on delivery only (no payment gateway yet). Orders are written through the `place_order()` database function, which re-prices the bag server-side.

## Getting started

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # type-check + production build into dist/
npm run preview   # serve the production build
npm run build:preview  # ONE self-contained HTML file in dist-preview/ (open by double-click)
```

Requires Node 20.19+ (Node 22 recommended).

## Stack & why

| Package | Why |
|---|---|
| `react`, `react-dom` | UI framework |
| `vite`, `typescript` | Fast dev server, typed production build |
| `react-router` | Client-side routing (shop, product, cart and other pages) |
| `motion` | Motion for React: every animation (reveals, parallax, drawers, menus) |
| `lucide-react` | Thin, consistent line icons (tree-shaken) |
| `@fontsource-variable/manrope`, `@fontsource/cormorant-garamond` | Self-hosted brand fonts: no third-party font requests |
| `@fontsource-variable/noto-sans-bengali` | Renders “বুনন” and the ৳ sign (Bengali subset only) |
| `vite-plugin-pwa` | Progressive Web App manifest, Workbox precaching, runtime image caching and SW update prompt |

Styling uses CSS Modules plus global design tokens (CSS custom properties). No UI kit and no Tailwind.

## Project structure

```
src/
  styles/        tokens.css (design tokens) · base · typography · layout · fonts
  theme/         motion.ts (motion & breakpoint tokens for JS)
  types/         shared TypeScript types
  data/          site.ts (editable copy) · images.ts (central image registry)
                 products.ts · collections.ts · navigation.ts   ← all demo data
  context/       StoreContext (cart, wishlist, drawers, toasts)
  hooks/         useLocalStorage · useLockBodyScroll · useEscape
  utils/         BDT formatting · search
  components/
    brand/       Wordmark + woven monogram
    common/      Button · IconButton · Img · Price · Badge · Drawer · QuantityStepper · SectionHeader · Toast
    layout/      AnnouncementBar · Header (with mega menu) · Footer
    navigation/  MobileNav
    product/     ProductCard · ProductRail
    cart/        CartDrawer
    search/      SearchOverlay
    animations/  Reveal · ImageReveal · ThreadLines
  sections/home/ Homepage sections
  layouts/       RootLayout
  pages/         HomePage · DesignSystemPage · interim pages
  routes/        router.tsx
public/images/   demo photography (+ credits.json)
```

## Routes

| Route | Page |
|---|---|
| `/` | Homepage: full-bleed hero, collections, new arrivals, signature collection, story, campaign, discovery, craftsmanship, newsletter |
| `/shop`, `/shop/panjabi` | Shop with category navigation, filters (fabric, size, colour, price, availability), sort and a mobile filter drawer |
| `/collections` | All collections |
| `/collections/:slug` | `festive`, `everyday`, `signature`, `new-arrivals` |
| `/product/:slug` | Product details: gallery with zoom, colours, sizes, size guide, quantity, add to bag, wishlist, details, related and recently viewed |
| `/search?q=` | Search results (also a search overlay from the header) |
| `/wishlist` · `/cart` · `/checkout` | Wishlist, bag, and checkout (validation → review → demo confirmation) |
| `/account` | Account placeholder (accounts need the backend) |
| `/our-story` · `/contact` · `/faq` | Brand and help pages |
| `/shipping` · `/returns` · `/privacy` · `/terms` | Policy pages (draft templates) |
| `/design-system` | Living style guide |
| `*` | 404 page |

## Working interactions

- **Navigation:** mega menu, mobile drawer menu and search overlay with live suggestions.
- **Product cards:** quick add by size, wishlist toggle and a hover image swap.
- **Shop:** filters and sorting stored in the URL, so a filtered view can be shared.
- **Product page:** colour and size selection, size guide modal, quantity, add to bag and recently viewed products.
- **Cart:** cart drawer and cart page. Change quantity, remove, move to wishlist, see totals and the delivery estimate.
- **Checkout:** checks name, Bangladeshi mobile number, email, district (64 districts), area and address. Delivery and payment are chosen, the order is reviewed, then a demo confirmation is shown and the cart is cleared.
- **Forms and content:** newsletter and contact forms (validated, demo only) and FAQ accordions.
- **Persistence:** cart, wishlist and recently viewed products stay in `localStorage`.

## Demo-only (frontend phase)

- Product catalogue, prices, SKUs, size chart and delivery charges are sample data.
- Photos are free Pexels images hot-linked from the Pexels CDN (see `src/data/images.ts`). The site needs an internet connection to show them.
- Checkout, newsletter and contact never send data anywhere. Online payment is a placeholder.
- Policy pages and service claims are draft templates for the business to review.

## Next: backend phase

- Product, inventory and collection APIs with a database, replacing `src/data/*`.
- Customer accounts and authentication, order history and saved addresses.
- Order creation, plus bKash, Nagad and card payment gateways.
- Courier integration (rates, tracking) and SMS/email notifications.
- Admin dashboard for products, orders and content.
- Real BUNON photography, served through an image CDN.

## Replacing demo content

- **Photos:** edit `src/data/images.ts`. Every image on the site is referenced from there by key. Put the files in `public/images/`.
- **Products:** edit `src/data/products.ts`. Only set `compareAtPrice` for a genuine markdown.
- **Copy:** edit `src/data/site.ts`. The tagline, announcement, hero, story, brand principles and service statements are all placeholders to confirm with the business.

## Progressive Web App (PWA) & testing install / offline

The storefront builds as an installable Progressive Web App (`dist/manifest.webmanifest` + Workbox `dist/sw.js` with `registerType: "prompt"`). Desktop (`≥ 1024px`) and tablet (`768–1023px`) keep their responsive header and drawer navigation, while mobile phones (`< 768px`) present a native-feeling app shell (compact top app bar, 5-tab bottom navigation, drag-to-close bottom sheets, per-tab scroll preservation, and sticky Add-to-Bag bar).

> Service worker registration is enabled on production builds (`npm run build && npm run preview`) and intentionally disabled in `npm run dev` and `npm run build:preview` (single-file HTML).

1. **Start the production preview** (HTTPS or `http://localhost` is required for service workers):
   ```bash
   npm run build
   npm run preview   # http://localhost:4173
   ```
2. **Test install (Android / Desktop Chrome):**
   - Open `http://localhost:4173` in Chrome, browse at least two product pages (or reload in a second session) to trigger the engagement-gated install bottom sheet, or tap **Install App** on `/account` (or Chrome's address-bar install icon).
   - Dismissing remembers the choice for 14 days in `localStorage` (`bunon.pwa.v1`). Once launched in `display-mode: standalone`, browser install prompts and **Install App** buttons hide automatically.
3. **Test install (iOS Safari):**
   - Open the HTTPS deployment URL in iOS Safari to see the one-time **Add to Home Screen** instructional sheet (`Share → Add to Home Screen`), or trigger it anytime from `/account` → **Install App**.
4. **Test offline reload & local persistence:**
   - Visit `/` and browse a few products online so Workbox precaches the app shell/fonts and caches viewed Pexels photos (including opaque responses).
   - Enable **Offline** in DevTools → **Network** (or **Application → Service Workers**), reload `/`, `/shop`, `/cart`, or `/wishlist`. Cached pages, bag items, and wishlist continue working via Workbox and `localStorage`; uncached remote images display a woven fallback surface.
5. **Test the SW update toast:**
   - With a tab open on `npm run preview`, make a small edit and run `npm run build`.
   - Trigger an update check (e.g. click **Update** in DevTools → **Application → Service Workers**) to see the **"New version available — Refresh"** toast, then click **Refresh** to activate the waiting worker.

See `DESIGN_SYSTEM.md` for the visual decisions.
