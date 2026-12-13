# Portfolio Studio

Open `/studio` on this **Next.js recreation** to add a Project, Resource, Design Engineering entry, Post or Page. It doesn’t change anything on Framer or overwrite existing portfolio entries.

| Section | Public address |
| --- | --- |
| Projects | `/projects/<slug>` |
| Resources | `/resources/<slug>` |
| Design Engineering | `/design-engineering/<slug>` |
| Posts | `/posts/<slug>` |
| Pages | `/pages/<slug>` |

1. Choose a section and enter a title. The studio suggests a URL slug; you can change it until the first save.
2. Add a title. A summary and body are required to publish. Use blank lines between paragraphs, `## Heading` for headings and `- Item` for lists. HTML is shown as text, not executed.
3. Choose **Save draft**. Use **Preview saved draft** to see the draft privately. Saving or editing a draft never replaces the public copy.
4. Choose **Publish** when ready. The public section and sitemap update. **Unpublish** takes down the public copy but keeps the draft.
5. Cover images are optional; enter an existing `/source-assets/` path or a public HTTPS image URL and describe it. This version doesn't host uploads. Remote covers load directly in a visitor's browser, without a referrer. Use an approved asset host rather than private or expiring URLs.

## Local mode

Use Node 22 or newer. From the project root:

```sh
npm ci
openssl rand -hex 32
# In ignored .env.local, set CMS_OWNER_KEY to the generated value
# and CMS_LOCAL_FILE to .qa/studio.json, then start the app:
npm run dev
```

Save your generated owner key privately and paste it into the browser at `http://localhost:3000/studio`. The development file mode isn’t suitable for multiple writers or deployment. The ignored `.qa` directory is for scratch data only.

## Deployment

- Provision or choose a Postgres database after deciding where published content should live. Run [schema.sql](schema.sql) once. Keep backups alongside the rest of the portfolio.
- Set the server-only `CMS_DATABASE_URL` to the TLS-enabled pooled runtime connection URL. Use a dedicated user with only SELECT/INSERT/UPDATE privileges on `portfolio_entries` and `portfolio_studio_login_limits`; the runtime does not apply migrations. Vercel Preview and Production require verified TLS to the named database host. Set `CMS_PUBLIC_DATABASE_URL` for a separate, unprivileged role with only SELECT on `public.portfolio_published_entries` (plus schema USAGE). Do not grant that role access to tables, unpublished data or writes. Set `CMS_OWNER_KEY` to an independently generated 32-byte random secret. Do not use `NEXT_PUBLIC_` variables or paste credentials into a PR.
- Production Studio sign-in requires Vercel’s system environment variable `VERCEL=1`, its [edge-controlled `x-vercel-forwarded-for` header](https://vercel.com/docs/headers/request-headers#x-vercel-forwarded-for) and the durable throttle table above. The app does not accept caller-provided or generic forwarding headers. An absent/malformed edge value or database error stops sign-in; non-Vercel hosts need an equivalent trusted-ingress integration before enabling Studio. Don’t expose a bypass around the platform ingress.
- Each IPv4 address or IPv6 /64 can attempt five sign-ins per 15-minute window (including successful attempts); other networks are unaffected. The server stores only an HMACed network prefix, attempt count and expiration. Use the daily cleanup from the schema under an operator/maintenance role. For production, also restrict Studio at the platform edge where possible and keep your random owner key in a password manager. Development uses a process-local limiter; it is not a production fallback.
- Use separate preview and production databases, owner keys and credentials. Leave these settings unset wherever no studio is intended. In a deployed build, omitting an owner key or either database URL disables the editor; local JSON files are accepted only by the development server.
- Sign in through HTTPS. The session uses a signed, HttpOnly, SameSite=Strict cookie scoped to `/studio` that expires after eight hours and is invalidated by rotating the key. Sign out when done. Sign-out clears this browser's cookie, not copies outside it; rotate the owner key to revoke all sessions after suspected disclosure. The shared key is intended for one owner, not a team identity system.
- Publish a harmless test entry in the preview database first, verify its draft visibility, links and sitemap, then unpublish it. Only choose a production database/deploy after the preview check.

## Verification

- `npm run lint`
- `npm run build`
- `node --experimental-strip-types --test tests/cms-model.test.mjs` (Node 22+)
- Browser smoke test: try signing in with an incorrect key; sign in correctly; create and preview a draft; verify its public URL and signed-out preview are inaccessible; publish it and confirm its section/sitemap; save a private edit and check that the public copy is unchanged; unpublish and confirm it disappears; sign out and verify the preview is inaccessible again.
