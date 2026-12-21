# Reylix 2.0 — Preview integration plan

This is the **non-production** integration branch for Reylix 2.0, created from the existing production main commit `8070cb0b`.

## Implementation ready as a standalone integration patch

A ZIP package named `Reylix-2.0-NextJS-Preview-Integration.zip` was prepared in the corresponding ChatGPT conversation. It contains:

- `app/v2-preview/page.tsx` — an isolated private-preview Next.js App Router page;
- `public/reylix-v2/index.html` — the responsive V3 concept with embedded 3D GLB;
- `public/reylix-v2/scene.js` — mouse-responsive, optional WebGL renderer;
- `public/reylix-v2/styles.css`;
- `public/reylix-v2/assets/*.webp` — desktop/mobile/low-resource posters;
- `public/reylix-v2/Reylix-Orbital-Core-V3.glb` — standalone 193 KB 3D model;
- `README.md` — copy, QA, and rollback instructions.

**Important:** These prototype files are NOT yet committed to this branch. Upload/copy the ZIP's contents into the branch before testing `/v2-preview`. This repository note must not be mistaken for a completed deployed preview.

## Safety checklist

1. Keep production `main` unchanged.
2. Review hosting auto-deploy and preview privacy before pushing prototype assets.
3. After applying patch on this branch, run `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build`.
4. Test `/v2-preview` in normal GPU-enabled Chrome/Edge on mobile and desktop.
5. Verify real WebGL status, frame rate, no horizontal overflow, and reduced-motion fallback.
6. Don't connect real contact/booking forms before permanent storage + notifications are verified.
7. Do not merge or deploy the preview to the live site until explicitly approved.

The code's initial integration is deliberately **isolated in an iframe** because the V3 demo has global CSS; direct embedding could damage existing marketing page styles. This is a first staging milestone, not the final native React Three Fiber integration.
