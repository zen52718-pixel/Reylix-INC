# Reylix 2.0 — service preservation and Higgsfield usage

## Required existing public industries
These values must continue to come from `components/marketing/content.ts` / `VERTICALS`:

1. Real Estate
2. Home Services
3. Legal
4. Insurance
5. Healthcare

Legal and Real Estate may receive featured visuals, but other three industries must remain visible.

## Required six existing capabilities
These values must continue to come from `INFRASTRUCTURE`:

1. AI
2. Automation
3. CRM
4. Websites
5. Paid Acquisition
6. Sales Systems

The existing `STAGES` customer journey and client/publisher pages must also remain available. Do not label currently offered services as absent, or add unsupported results/endorsements.

## Current preview scope
- `app/v2-preview/page.tsx`: isolated server-rendered design preview with all offerings.
- `app/v2-preview/preview.css`: scoped temporary orbiter and layout.
- This first branch preview is **CSS concept art**, NOT the complete approved real-time GLB / full photorealistic asset.
- The standalone V3 demo and .glb exist in the prior ChatGPT prototype package and must be integrated and verified separately.
- Existing homepage, routes, database, lead capture, domain and deployed production branch are unchanged.

## Higgsfield usage policy — no spending yet
Higgsfield's current role is optional *visual pre-production*, not site hosting:
1. If the static hero composition needs further cinematic refinements, use Higgsfield imagery as **moodboards/keyframes** only.
2. Once the orbital geometry is on the preview route and movement is verified, optional Higgsfield video can guide light/camera choreography.
3. Reconstruct the approved look with own Blender/Three.js assets instead of playing a heavy video on the live homepage.
4. Use a read-only balance and cost quote before any generation, then require explicit user approval for actual credit expenditure.
5. Don't pay for services or a hosting upgrade; aim for the existing Hostinger plan and free/or included tools.

## Next required QA
- Inspect actual Next.js project in a test checkout and run typecheck, tests, build.
- Integrate GLB asset and validate GPU rendering in physical Chrome/Edge.
- Compare 3D layout against the user's exact screenshot at desktop and mobile.
- Measure slow-device loading / reduced-motion.
- Verify inquiry form permanence and email notification before production migration.
- Keep development branch out of production until explicit approval.
