# REYLIX 2.0 — PRODUCTION CANDIDATE (UNDEPLOYED)
This is an isolated source-code candidate. It must NOT be uploaded or pushed to the linked GitHub main branch until release prerequisites have been independently verified and the owner specifically authorizes deployment.

- Approved visual direction retained (real Three.js orbital R hero).
- Real contact and partner handlers reinstated from existing service/repository architecture.
- Release guard prevents fake successful submissions if durable MySQL and email delivery are not configured.
- Configuration and validation guide: docs/HOSTINGER-PRODUCTION-CANDIDATE-READINESS.md.
- Safe schema migration for a DISPOSABLE test database: sql/hostinger/001_website_inquiries.sql.
- External Hostinger MySQL, SMTP, backups, real hardware and owner deployment authorization have NOT been verified.
- Legacy Supabase modules are inherited from the old backend and not activated or needed for public website inquiry storage.
- To validate locally with Node 22: npm ci && npm run typecheck && npm run lint && npm test && npm run build.
