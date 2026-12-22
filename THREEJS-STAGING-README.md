# Reylix 2.0 — REAL Three.js Interactive 3D (private staging)

**STAGING ONLY. DO NOT UPLOAD THIS PACKAGE TO THE LIVE REYLIXINC.COM WEBSITE OR PUSH TO GITHUB MAIN.**

## What changed
- Old custom WebGL + static hero is replaced with a **procedural, actual Three.js scene**, generated from open-source Three.js and Three.js examples, with no paid media/rendering service.
- Metallic orbital rings, layered sapphire cube, glowing geometric 3D R, gallery architecture, studio reflections, floor lighting and moving particles.
- Desktop and mobile: loads actual 3D by default on supported browsers, drag to rotate, pause motion, auto-pause when tab or section is hidden.
- Progressive fallback: devices with failed/disabled WebGL or data-saving preferences show the preexisting cinematic image. "Try live 3D" permits an attempt on fallback.
- Rendering uses capped pixel ratios and ~22fps low-power / ~32fps desktop; not the same appearance as a static cinematic photograph.
- User-facing control reads **LIVE THREE.JS 3D** when the actual canvas rendered successfully.

## Validated before staging deployment
- Local TypeScript `tsc --noEmit`: pass.
- Real Chromium browser: desktop 1440 and mobile 390 return LIVE THREE.JS 3D with no JavaScript errors; real canvas activated, mouse drag tested.
- Existing automated tests: 208 passed, 11 legacy Supabase RLS tests skipped.
- `npm ci --dry-run` against updated package-lock: succeeds, with `three@0.187.0` + matching community types.
- Final Next.js build verification is recorded separately when completed; do not assume a successful Hostinger build before reviewing Hostinger logs.

## Hostinger deployment scope
- Upload ZIP to **the existing temporary `driven-darkgoldenrod-newt-12.hostingersite.com` staging app only**, through its Deployments > Redeploy > Upload new files.
- Next.js, Node.js 22.x, runtime Node.js, npm, `npm run build`, output `.next`, root `/`.
- This staging variant retains synthetic demo-only form behavior; it does not write inquiries or send email.
- No production environment secrets, MySQL credentials or live SMTP access required; **do not connect production database or main domain**.
- Protect the staging site before sharing externally; noindex is not an access control.
- If the staging version fails to build or run, use Hostinger Roll back to previous staging version.

## Explicitly pending for production
- The final production build must use a **separate production candidate with working real form handlers**, not this demo staging archive.
- Hostinger MySQL (actual persistence), Hostinger SMTP deliverability, privacy / consent review, backup and rollback verification, real mobile GPU benchmark, and business owner design approval remain gates.
- No deploy to `reylixinc.com` without the owner's separate explicit approval.
