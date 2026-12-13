# Preview-only portfolio search

Open **Search portfolio** from any `/review` direction. It is not part of public navigation and uses the same production-deny and preview access rules as the concept comparison. Keep Vercel Deployment Protection enabled for preview review. Noindex is not access control.

Search indexes the checked-in public Work, Projects and Resources snapshots and a short allowlist of public landing pages. Where the snapshots overlap it chooses one result, generally the Work route for Design Engineering and the Resources route for resources. Search does not consult the CMS, preview drafts, outside sites or analytics. Typing and ranking run locally in the browser; queries are not added to URLs or stored.

Try a specific title (Aperture), a company (RingCentral) and a miss. Tab through actual links or use Enter in the field to move focus to the first match, then Enter again to open it. Escape and Clear restore the suggestions and return focus to the field. No motion or global keyboard shortcut is required.

```sh
PORTFOLIO_REVIEW=1 PORTFOLIO_ANALYTICS=0 npm run dev
node scripts/check-review-search.mjs http://127.0.0.1:3000
```

The browser check is synthetic acceptance evidence, not participant UAT or the 9/10 release gate. Consider layering on public navigation only if reviewer tasks show that search helps visitors find known work; the ordinary Work and Resources links remain the primary discovery path.
