# Reylix 2.0 — production candidate, NOT approved for deployment

**Build type:** isolated, undeployed candidate derived from the owner's approved visual staging build.

## Release prohibitions
- Do not modify reylixinc.com, Hostinger live website, production database, or GitHub main.
- Do not push this candidate to the linked repo: Hostinger automatic deployment may trigger.
- This is NOT the staging ZIP; staging and production form behaviors differ deliberately.
- Do not paste passwords, DATABASE_URL, SMTP secrets, or account credentials into chat or source.

## What changed
1. Removed fake-success form handlers in the production candidate only.
2. Added fail-closed runtime guard for both public form endpoints when NODE_ENV=production.
3. Requires INQUIRY_STORAGE_BACKEND=mysql, DATABASE_URL and configured email delivery before acknowledging submissions.
4. Preserved real validation, consent audit fields, honeypot, rate limiter, correct inbox routing, MySqlInquiryRepo, and existing Three.js design.

## Required Hostinger variables (set ONLY in protected Hostinger environment)
- INQUIRY_STORAGE_BACKEND=mysql
- DATABASE_URL=mysql://<user>:<URL-encoded-password>@<host>:3306/<database>
- SMTP_USER=<verified dedicated sender address>
- SMTP_PASSWORD=<sender mailbox password>
- EMAIL_FROM=<same address as SMTP_USER>
- SMTP_HOST=smtp.hostinger.com
- SMTP_PORT=465
- CONTACT_INQUIRY_EMAIL=<verified contact mailbox>
- PUBLISHER_INQUIRY_EMAIL=<verified publisher mailbox>
- NEXT_PUBLIC_SITE_URL=https://reylixinc.com (production only; differs on staging)
- STORAGE_BACKEND=memory for unrelated legacy platform if it remains disabled, never as inquiry storage.

Do NOT use SMTP passwords of personal employee mailboxes. Database and SMTP must be checked in a disposable isolated test environment first.

## Exact production acceptance gates
- Owner has separately authorized a production release after reviewing candidate.
- Backup of current production source/assets, environment variable names/settings and database exists, with demonstrated rollback.
- Hostinger plan verified to support this specific Node 22/Next.js 15 build.
- In an isolated test DB, execute only sql/hostinger/001_website_inquiries.sql.
- Test table insert, consent record, email notification routing to both intended inboxes, no duplicate sends.
- Test form submission with DB disabled: must return failure (not 201).
- Test bad SMTP credentials: DB record must survive and an alert must be visible.
- Verify real mobile 3D frame rate, fallback, accessibility and privacy notice; test robots/canonical/sitemap.
- Production migration/changes and GitHub main changes only after owner's explicit approval.

## Important known limits
- These tests cannot establish real Hostinger MySQL connectivity or SMTP receipt without actual sandbox/Hostinger credentials.
- The current notification service logs failed delivery; production observability/alerting should be added before traffic.
- The wider inherited legacy operations platform contains unused Supabase code. This candidate does NOT add Supabase or require it for public website forms.
- Legacy RLS tests remain skipped and do not imply verified database permissions.
- The hero is genuine Three.js but photorealistic parity and physical-device performance are separate acceptance gates.
