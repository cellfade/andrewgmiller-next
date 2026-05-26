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

## Known Notes

- The contact form uses a `mailto:` fallback. A production form handler can be added before launch if needed.
- The live Framer sitemap exposes duplicate detail URLs under both `/projects/*` and `/resources/*`; this rebuild preserves those URLs for compatibility.
- Some very large animated media assets were too slow to download during crawl. The UI uses locally downloaded assets where available and keeps the core page/gallery structure intact.
- `npm audit --omit=dev` reports a moderate advisory in Next's bundled PostCSS. The suggested forced fix downgrades Next to `9.3.3`, so it was not applied.
