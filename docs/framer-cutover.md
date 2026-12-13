# Framer parity and cutover checklist

## Boundary

This is the Next.js recreation of the portfolio. The existing Framer site remains live. Nothing in this repository changes the live DNS, Framer project, analytics settings or contact workflow.

## Route compatibility

Retain the existing `/projects`, `/resources`, `/stack`, `/about` and `/contact` routes and their published detail slugs. The current Framer sitemap also uses `/work`, `/work/<slug>` and `/design-engineering`. Preserve those paths as part of a future cutover. Do not rename a published slug just to correct a page title.

Review a representative case study, resource, Design Engineering item and the homepage at desktop and mobile widths. Compare copy, image crop, navigation and keyboard behavior. A route returning 200 is not proof of visual parity.

## 404 recovery

An unknown URL should return HTTP 404 and show links to Home, Projects, Resources and Contact. In GA4, group 404 views by page path and query string, then inspect the referrer before deciding what to fix. Correct broken internal links at the source and redirect legacy URLs only to a known replacement. Do not redirect all missing URLs to the homepage.

## Before switching hosting

- Validate public routes, metadata and sitemap against the current Framer snapshot. Check representative historic detail URLs too.
- Verify the actual contact workflow with a separately authorized test, not just the presence of a button.
- Configure the CMS only on an isolated preview first. Confirm logged-out visitors cannot access studio entries or publish drafts, and published entries survive a restart with durable storage.
- Verify the preview is not indexed and that test entries cannot leak to production storage.
- Confirm production configuration and a rollback plan before changing DNS or publishing to the existing domain.

Run the public route smoke test against a running build: `node scripts/smoke-portfolio.mjs http://localhost:3000`.

The Projects and Resources indexes mirror the checked Framer card sets and order. Editor-published entries appear alongside that baseline without overwriting it.

## Cutover sequence

1. **Baseline.** Export the Framer route inventory, identify redirects and note any externally hosted videos or prototypes separately. Keep the original Framer project and its configuration available as rollback. Framer Motion is a React library, not a Framer-hosting dependency; intentionally linked Framer resources can remain.
2. **Isolated preview.** Use the existing Next.js hosting project only after verifying the branch and alias. Keep staging private or noindex. Configure separate preview Postgres, Studio access key and contact transport. Use synthetic content and verify receipt without contacting a real prospect.
3. **Pass the release gate.** Complete the QA record for the exact commit, covering phone and desktop. Verify redirects, true 404s, canonical metadata, sitemap, keyboard, touch, contact delivery, Studio permissions, database backup and restore, and analytics continuity. Static legacy stories keep working independently of the CMS; a bulk import for editing them in Studio is a separate migration.
4. **Owner-controlled DNS switch.** Record the current apex and www DNS targets and TLS status. Get owner approval for the traffic switch and rollback window. Preserve mail records (MX, SPF, DKIM, DMARC and other TXT records) and unrelated subdomains. Confirm the new hosting service recognizes both addresses before changing anything. Do not cancel Framer during this phase.
5. **Verify or roll back.** Check apex and www, HTTPS, old case study links, contact receipt, Studio access and analytics after the switch. Restore the recorded DNS targets if critical flows fail. Retire Framer only after the replacement has been verified and the owner is ready to cancel it.

Vercel Preview responses emit noindex and disallow crawling; other staging hosts can set `PORTFOLIO_NOINDEX=1` before building. Noindex is not access control. Use staging deployment protection for nonpublic material. Vercel Analytics is production-only and excludes Studio; set `PORTFOLIO_ANALYTICS=0` to turn it off. Confirm analytics event continuity explicitly before switching.
