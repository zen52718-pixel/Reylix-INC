'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Mounts the industry page's water behind the intro. The scene module is loaded only when
 * this renders, so the pages that do not use it never download three.js for it.
 */
export function IndustryWaves({ slug }: { slug: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current, host = hostRef.current;
    if (!canvas || !host) return;
    let controller: { destroy: () => void } | null = null;
    let cancelled = false;

    import('@/app/v2-preview/IndustryWaves')
      .then(({ createIndustryWaves, WAVE_PRESETS }) => {
        if (cancelled) return;
        const preset = WAVE_PRESETS[slug];
        // No preset means no water, rather than someone else's water.
        if (!preset) return;
        controller = createIndustryWaves({
          canvas,
          container: host,
          preset,
          reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
          onReady: () => setLive(true),
          onFailure: () => setLive(false),
        });
      })
      .catch(() => { /* the page is complete without it */ });

    return () => { cancelled = true; controller?.destroy(); };
  }, [slug]);

  return (
    <div ref={hostRef} className={'ry2-intro-waves' + (live ? ' is-live' : '')} aria-hidden="true">
      <canvas ref={canvasRef} className={live ? 'is-live' : ''} />
    </div>
  );
}
