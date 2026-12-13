# Contact delivery

The email and LinkedIn links on `/contact` work independently of the form. A deployment with no complete transport configuration shows direct email and does not collect a message.

## Enable a verified form in a preview first

1. Choose an HTTPS webhook you control. It must accept a server-to-server `POST` authenticated with an `Authorization: Bearer …` header and handle JSON with `event: "portfolio.contact"`, `name`, `email` and `message`. Route the message to your actual inbox, using `email` as the reply-to address. A 2xx means the webhook accepted it, not that an email was delivered.
2. Add server-only `CONTACT_WEBHOOK_URL`, `CONTACT_WEBHOOK_TOKEN` (at least 24 characters) and a distinct random `CONTACT_BUCKET_KEY` (at least 32 characters). The URL cannot contain credentials, a query or a fragment.
3. Apply [schema.sql](schema.sql) to an approved Postgres database. Set the server-only `CONTACT_RATE_DATABASE_URL` to its TLS-enabled pooled runtime URL. Grant the runtime user SELECT/INSERT/UPDATE on `portfolio_contact_limits`, not schema ownership. Use separate preview and production settings rather than sending test messages to the production inbox.
4. Verify exactly one real inbox receipt and the expected Reply-To in a controlled preview inbox before using the form as the default contact path. If the webhook rejects the request or times out, the page tells visitors to email directly instead. Drafts are not persisted by the portfolio.

The check is limited to 15 accepted send attempts per 15-minute UTC window across a deployment, three per normalized email and five per platform-verified Vercel client IP where that header is available. Failed deliveries count as attempts; blocked requests never reach the transport. The database stores only a global counter and HMAC-based buckets (no plaintext email, IP or message) and uses an IPv6 /64 network bucket. Run the schema’s daily cleanup as a separate maintenance role. If the rate database fails, the app does not attempt delivery. The optional in-memory limiter and HTTP loopback webhook are for the Next development server only.

## QA

- `node --experimental-strip-types --test tests/contact-model.test.mjs` (Node 22+)
- `npm run lint` and `npm run build`
- With settings unset, confirm direct email renders and no send button appears.
- In a throwaway local or preview configuration, verify validation, the bot trap, webhook acceptance/rejection and the repeated-sender limit before enabling production. Verify a genuine delivery receipt separately when an inbox transport is connected.
