# Reylix 2.0 — Hostinger-only inquiry storage (PRE-DEPLOYMENT)

**Review-only instructions. Do not connect database, restart hosting, merge branches, or deploy until owner authorizes.**

## What this changes

The contact and publisher application forms can save inquiries durably to **Hostinger MySQL**. The legacy platform's other repositories are intentionally unchanged. Supabase is **not used for website inquiry persistence**. Other legacy operations functionality may still contain Supabase code; do not remove it until equivalent storage and authentication are explicitly scoped and tested.

- Website hosting: Hostinger Next.js application (Node.js **22**).
- Frontend and API routes: unchanged.
- Form persistence: `INQUIRY_STORAGE_BACKEND=mysql`; `DATABASE_URL=mysql://...@127.0.0.1:3306/...` from Hostinger, configured server-side only.
- Email notifications: Hostinger SMTP (`SMTP_USER`, `SMTP_PASSWORD`).
- Legacy operations repository backend: `STORAGE_BACKEND=memory` until separately migrated. This is **not** durable for campaigns, payouts, leads, portal records, etc.; do not treat those legacy features as ready for production without further planning.
- Database migration: `sql/hostinger/001_website_inquiries.sql` (creates only `website_inquiries`).
- Readiness: `GET /api/readyz` is 200 when configured storage is reachable; 503 if missing or inaccessible. `/api/healthz` remains a liveness probe and is not a persistence check.

## Environment keys — names only

`STORAGE_BACKEND=memory` (legacy platform), `INQUIRY_STORAGE_BACKEND=mysql`, `DATABASE_URL` (server-only), `SMTP_USER`, `SMTP_PASSWORD`, optional `EMAIL_FROM`, `CONTACT_INQUIRY_EMAIL`, `PUBLISHER_INQUIRY_EMAIL`.

Do not put MySQL credentials in `NEXT_PUBLIC_*` values or in GitHub commits, logs, screenshots or chat. Do not share passwords with the assistant. No real database was connected during this implementation.

## After explicit owner approval (future steps, NOT performed)

1. Confirm the Hostinger plan offers a separate MySQL database for the Node.js web app and Node 22 runtime. **Hostinger's database Connect Wizard may automatically rebuild** the application; do not click Add to app before approved release window.
2. Take backups of current application, SMTP configuration, DNS and any existing database. Set a rollback owner.
3. Create a **disposable Hostinger MySQL test database**; never use the production database for dry runs. Save its credentials privately in Hostinger hPanel.
4. Execute `sql/hostinger/001_website_inquiries.sql` against that disposable database using authorized phpMyAdmin or a secure MySQL client.
5. In a safe, separately isolated **non-public** staging instance, configure `INQUIRY_STORAGE_BACKEND=mysql` and the server-only `DATABASE_URL` pointing at the test database.
6. Verify `GET /api/readyz` returns 200, then submit synthetic contact and publisher forms with consent. Confirm exactly two rows in `website_inquiries`, correct fields, no duplicates, and no cross-routing of recipient emails.
7. Stop the MySQL test database (or temporarily revoke its test user) and verify `/api/readyz` 503, form POST 500 and no false success. Restore test access; retest.
8. Confirm SMTP delivery to controlled test inboxes using non-production credentials, backups, privacy notice, retention policy, access controls and incident alerts.
9. Audit physical-device WebGL performance and final design. After owner approval, schedule one controlled Hostinger release with a rollback plan.

## Known limitations

- No live Hostinger database or production mailbox was accessed during preparation.
- MySQL adapter repository tests use a mocked SQL client; actual MariaDB query execution is pending isolated database access.
- `/api/readyz` checks MySQL availability only; it does not validate SMTP or the legacy operations store.
- No runtime schema changes occur automatically; the migration is manual after approval.
- `MySqlInquiryRepo.list()` uses an unbounded SQL read with in-process filtering. If the operations UI starts using high-volume inquiry listing, add pagination and server-side filtering first.
- Database retention, privacy policy wording, backup restoration, and restricted operator access require sign-off.
