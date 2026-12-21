# TAVÉA store (Next.js 14 + Supabase)

Bilingual FR (default) / AR (RTL), mobile-first, Cash on Delivery, MAD. Admin dashboard at `/admin` (French).

## Setup
1. Create a Supabase project. In the SQL editor run, in this order: `supabase/schema.sql`, `supabase/schema_v2.sql`, `supabase/schema_v3.sql`. Edit the example delivery fees (or change them later in Admin → Marketing).
2. `cp .env.example .env.local` and fill it in. `SUPABASE_SERVICE_ROLE_KEY` is server-only. Set `NEXT_PUBLIC_SITE_URL`.
3. `npm install && npm run dev`. Deploy on Vercel with the same variables.
4. Create your owner account in Supabase → Authentication → Users, then run: `insert into profiles(id,is_admin) values ('<that user uuid>', true);`
5. Open `/admin`, sign in, add products (photos upload to the `products` storage bucket), set contact info, policy pages and the announcement bar.

## What works
- Storefront: home, shop (filters: gender, family, price, volume, stock, new, best sellers; sorting; text search), instant search suggestions, product page (gallery, volumes, stock, quantity, add to cart, buy now, notes pyramid, related products, moderated reviews, wishlist), persistent cart, checkout with Moroccan phone validation, city-based delivery fees, discount codes, order number and confirmation summary.
- Orders are priced, stock-checked and saved atomically inside Postgres (`place_order`); the browser never decides prices.
- Admin: analytics (sales, orders, average basket, pending, best sellers, monthly chart), products (create/edit/delete, photos, volumes, stock, notes, flags), orders (details, confirm/ship/deliver/cancel with automatic restock), customers and order history, discount codes, delivery fees, announcement bar, homepage banner, policy pages FR/AR, newsletter subscribers (+CSV), review moderation.
- SEO: per-product metadata, hreflang alternates, JSON-LD, sitemap, robots. Row-level security on every table.

## Honest limits
- Online card payment is NOT implemented. Only Cash on Delivery is live, and nothing simulates a paid order. Add a provider contract (CMI, Payzone, Stripe…) and a payment step in `app/api/checkout`.
- "Frequently bought together" shows related products (no purchase-history model yet). Longevity/occasion are not fields yet.
- The catalogue is empty until you add products; mark placeholders `is_demo` so the site labels them.
- Policy pages show a placeholder until you write the text (I did not invent legal text).
- Written and statically reviewed, but I could not run `npm install` or a build here: expect small first-run fixes.


## v3 upgrade (luxury edition)
Black/charcoal/champagne/ivory identity, loading screen, cinematic hero (image uploadable in Admin → Marketing), best sellers / new arrivals / special offers / gift sets / reviews sections, bottom navigation bar and sticky add-to-cart on mobile, cart drawer, image gallery with zoom, fragrance pyramid, longevity/projection/season/day-night/occasion fields, share button, wishlist, product comparison (up to 3), recently viewed, frequently bought together, fragrance quiz (`/quiz`), back-in-stock requests, FAQ page, floating WhatsApp button (+212 73 05 47 420).

Checkout: form → review screen → confirm. The order is saved in the database first (prices, stock, discounts and delivery computed on the server; double taps cannot create two orders), then the confirmation page shows a WhatsApp button that opens a ready, URL-encoded message with the full order. The WhatsApp number lives in `lib/config.ts` / `NEXT_PUBLIC_WA_NUMBER`.

Add or change products, prices, stock and photos: Admin → Produits. Manage orders (pending → confirmed → preparing → shipped → delivered / cancelled, with automatic restock on cancel, CSV export): Admin → Commandes. Discount codes, delivery fees by city, announcement bar, hero, banner, policy/FAQ texts, categories, reviews, subscribers, stock alerts: Admin → Marketing.

### Still external or not done
- Real photography: until you upload photos, products show a locally generated bottle illustration. Instagram gallery shows a link only (no fake photos).
- Card payment (needs a provider contract), per-ingredient illustrations, automatic back-in-stock messages (requests are stored; you contact customers yourself).
- Never run here: `npm install`, `next build`, browser or device tests. Static checks only (translation keys, bracket balance).
