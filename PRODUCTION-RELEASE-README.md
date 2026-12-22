# Reylix 2.0 — production RELEASE CANDIDATE; NOT DEPLOYED

This upgrades existing reylixinc.com, not a new website or new repo.
Do not upload to live Hostinger or push to zen52718-pixel/Reylix-INC main until explicit owner production-deployment authorization.

## Differences from approved staging
- All accepted cinematic Three.js and multi-service website content retained.
- Real contact/publisher form handlers and durable Hostinger MySQL storage.
- No staging-wide noindex headers; public marketing pages are crawlable.
- robots.txt allows normal crawl while excluding /api/, with production sitemap.
- Privacy, Terms and preview routes retain intentional per-page robots protection.
- Production /api/readyz fails HTTP 503 unless MySQL is configured, SQL table reachable, and mail transport configured; /api/healthz is liveness only.
- Both forms refuse fake-success in absence of MySQL or configured email transport.

## Owner action gates BEFORE deployment
1. Independently verify staging Contact and Publisher test rows in MySQL table.
2. Confirm receipt of two test emails in the correct Hostinger mailboxes.
3. Verify Hostinger plan, full current production backup, rollback restoration procedure, existing live data preservation.
4. Prepare production-only MySQL database/table; do not reuse public staging credentials.
5. Set production Hostinger environment privately: INQUIRY_STORAGE_BACKEND=mysql,
   DATABASE_URL, SMTP_USER, SMTP_PASSWORD, SMTP_HOST, SMTP_PORT,
   EMAIL_FROM, CONTACT_INQUIRY_EMAIL, PUBLISHER_INQUIRY_EMAIL,
   NEXT_PUBLIC_SITE_URL=https://reylixinc.com. Never put secrets in ZIP.
6. Run production readiness and end-to-end tests during controlled maintenance.
7. Obtain explicit separate owner approval to deploy production release.

Node.js 22.x, Next.js 15, npm ci and npm run build.
