# Reylix 2.0 — Hostinger Staging Package (DEMO ONLY)

This is an independent preview artifact, **not** the production release. Do not merge into `main`, do not upload to the existing website, and do not bind to the existing production domain. It contains deliberate demo-only form handlers.

## Safety behavior
- All public form submissions return an explicit demo-only receipt. No actual email is sent and no records are persisted.
- `robots.txt` disallows indexing and page metadata sends noindex. These are not access controls: **protect staging with a login/password or IP restriction** before sharing a link.
- Node.js 22 required. No DATABASE_URL, SMTP password or service-role secrets required for the staging preview.
- This folder exists solely to review visual quality on live mobile devices without production changes.

## Provisioning after permission and access confirmation
1. In Hostinger, create a **separate** Node.js web app/site with its own temporary domain. Do not attach the live domain and do not import the existing GitHub `main` repo because it auto-deploys production.
2. Ensure project is private/password-protected; staging routes may otherwise be accessible despite noindex.
3. Install Node.js 22 and set build command `npm ci && npm run build`, output `.next` or as explicitly supported by Hostinger's Next.js wizard. Do not copy production .env values.
4. Deploy THIS package only to that independent staging site, not to the original production site. Check its preview URL.
5. Browse all 5 industries, 6 capabilities, contact and publishers. Test forms with synthetic data only.
6. When final approval is given, prepare production release from the OTHER clean release candidate and separate verified Hostinger MySQL + SMTP configuration. Never promote this staging demo build to production.
