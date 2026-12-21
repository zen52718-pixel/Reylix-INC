# Reylix 2.0 — Native GLB preview integration status

**Status 2026-12-22:** completed isolated technical integration, NOT production launch.

## Source and safety
- Branch: `feature/reylix-v2-preview` from production baseline `8070cb0b`.
- Preview route: `/v2-preview`.
- Existing production `main`, current homepage, forms, database, and Hostinger deployment are untouched.
- Preview is `robots: { index: false, follow: false }`, but **not password protected**; do not deploy it publicly before reviewing its access controls.

## Integrated files
- `app/v2-preview/page.tsx`: premium hero and complete offerings driven by existing `VERTICALS`, `INFRASTRUCTURE`, and `STAGES`.
- `app/v2-preview/preview.css`: isolated visual styles, desktop/mobile layout and fallback.
- `app/v2-preview/OrbitalCore.tsx`: interactive native WebGL browser renderer, GLB loader, mouse parallax, slow rotation, pause/play, reduced-motion, network/WebGL fallback.
- `scripts/generate-reylix-v2-glb.mjs`: deterministic no-dependency GLB generation at predev/prebuild.
- `package.json`: predev and prebuild scripts generate the model to `public/reylix-v2/orbital-core.glb` automatically.

## Existing offerings retained
**Industries (five):** Real Estate, Home Services, Legal, Insurance, Healthcare.
**Capabilities (six):** AI, Automation, CRM, Websites, Paid Acquisition, Sales Systems.
**Existing business pages:** Clients, Publishers, About, Products, Contact, Privacy and Terms remain untouched and linked.

## Verified technical checks
- GLB: generated successfully, glTF 2.0, 31 mesh primitives, 229,948 bytes raw (small initial uncompressed geometry).
- TypeScript: PASS.
- Existing Vitest suite: 202 PASS, 11 SKIPPED (integration tests that require unavailable external services).
- Next.js production build: PASS on Node 22; `/v2-preview` statically built. No new paid npm dependency added.
- Chromium software-WebGL QA (SwiftShader): `LIVE 3D / GLB` reported and scene visible in captured desktop and mobile images.
- Breakpoints 320, 390, 1440, 1920 pixels: no horizontal overflow, all 5 verticals and 6 capabilities present, no console errors in these test visits.
- Reduced-motion and deliberately failed GLB download: static fallback visible.
- Pause/resume controls: functional.
- All tests ran in isolated sandbox; not on production server.

## Important limitations / further work
- The native model is a lightweight engineering pass. Its visible chrome/glass lighting is more graphic than the original highly photorealistic approved reference. Further material/environment/geometry refinement required.
- WebGL QA used a software renderer, not real client GPU. Do not claim production 60fps, Lighthouse score, or real-user Core Web Vitals.
- No live Hostinger deployments, DNS, contact form, MySQL or SMTP changes were made.
- Hostinger currently shows Node 18.x; production/runtime upgrade and compatibility testing are separate tasks.
- Higgsfield generation credits spent: 0. Use only after cost quote and user approval for cinematic keyframes, optionally after further free lighting refinement.

## Next steps
1. Improve real-time chrome reflections and scene lighting while retaining low resource use.
2. Test physical GPU on Chrome/Edge/Android and measure actual frame time.
3. Review preview security before any staging deployment.
4. Design other sections and eventually durable form storage and notifications.
5. Require explicit approval before merging `main` or deploying live.

The previous `docs/reylix-v2-preview.md` described an earlier ZIP-only stage and is superseded by this status.
