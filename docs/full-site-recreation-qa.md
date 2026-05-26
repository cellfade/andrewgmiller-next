# Full Site Recreation QA

Source site: `https://andrewgmiller.com`

## Scope

- Recreated the homepage plus all routes discovered from the live Framer sitemap.
- Implemented static Next routes for `/projects`, `/resources`, `/stack`, `/about`, and `/contact`.
- Implemented generated static detail routes for every discovered `/projects/[slug]` and `/resources/[slug]` URL.
- Pulled live Framer metadata, text, image references, and local source assets into the rebuild.

## Verification

- `npm run lint`: passed.
- `npm run build`: passed; 47 static pages generated.
- Route smoke test: passed; 44 live sitemap routes returned `200` locally.
- Browser visual smoke: checked homepage desktop, homepage mobile, projects index, resources index, and a project detail route.
- Browser console: no errors observed on the homepage smoke test.

## Design / Frontend Audit Pass

- Matched the live header more closely by using the portrait avatar, rotating role label, larger primary CTA, and tighter menu button radius.
- Restored the homepage hero word rotation pattern for `websites`, `software`, and `products`.
- Rebalanced the homepage heading width and sizing so the desktop headline follows the live two-line composition more closely.
- Matched the live hero CTA treatment more closely with larger controls, bordered email button, and heavier primary button shadow.
- Added a functional menu disclosure with internal route links and `aria-expanded`.
- Removed inert `href="#"` links from stack tool lists and fixed the footer "more" link to Bento.
- Added reduced-motion handling for page reveals, card hovers, hero floating images, the type cycle, caret animation, and smooth scroll.

## Audit Verification

- `npm run lint`: passed.
- `npm run build`: passed.
- Local route smoke: passed; 44 sitemap routes returned `200` and no rendered page contained `href="#"`.
- Browser visual smoke: compared live/local homepage desktop, checked local homepage mobile, checked navigation menu open state.
- Browser console: no homepage errors observed after the audit fixes.

## Deep Page / SEO Audit Pass

- Captured desktop screenshots for all 44 recreated routes at `1440x1100`; local artifacts live in `.qa/rebuild-screenshots/desktop/`.
- Added canonical metadata for the homepage, static pages, project detail routes, and resource detail routes.
- Added `robots.txt` and `sitemap.xml` generation for the 44 public routes.
- Added root Twitter card metadata and Open Graph site/url metadata.
- Re-ran rendered HTML SEO checks across all routes:
  - 44/44 routes returned `200`.
  - 44/44 routes emit a non-empty `<title>`.
  - 44/44 routes emit meta descriptions longer than 50 characters.
  - 44/44 routes emit canonical links.
  - 44/44 routes emit Open Graph title, description, and image metadata.
  - 44/44 routes render exactly one `<h1>`.
  - 44/44 routes contain no `href="#"` links.
  - `/robots.txt` returned `200`.
  - `/sitemap.xml` returned `200` and contains 44 URLs.
- Re-ran browser accessibility/frontend checks after scrolling through routed pages:
  - 44/44 routes have zero unnamed links.
  - The full route set has zero unresolved image loads after lazy images are allowed to load.
  - A slower recheck confirmed previously flagged gallery images were lazy-load timing artifacts, not broken assets.

## Known Notes

- The contact form uses a `mailto:` fallback. A production form handler can be added before launch if needed.
- The live Framer sitemap exposes duplicate detail URLs under both `/projects/*` and `/resources/*`; this rebuild preserves those URLs for compatibility.
- Some very large animated media assets were slow during the original crawl. Current browser QA confirms the committed local gallery/source assets resolve successfully when rendered with enough lazy-load time.
- `npm audit --omit=dev` reports a moderate advisory in Next's bundled PostCSS. The suggested forced fix downgrades Next to `9.3.3`, so it was not applied.
