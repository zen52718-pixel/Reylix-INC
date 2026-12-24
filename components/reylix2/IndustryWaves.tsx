'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Mounts the industry page's water behind the intro. The scene module is loaded only when
 * this renders, so the pages that do not use it never download three.js for it.
 */
export function IndustryWaves({ slug }: { slug: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  // 'idle' is what the server renders, so the CSS art is the logo when JS never runs.
  // The moment this mounts we know the real one is coming, so the art steps aside then
  // rather than being swapped out under the visitor three seconds later.
  const [state, setState] = useState<'idle' | 'pending' | 'live'>('idle');

  useEffect(() => {
    const canvas = canvasRef.current, host = hostRef.current;
    if (!canvas || !host) return;
    let controller: { destroy: () => void } | null = null;
    let cancelled = false;
    setState('pending');

    import('@/app/v2-preview/IndustryWaves')
      .then(({ createIndustryWaves, WAVE_PRESETS }) => {
        if (cancelled) return;
        const preset = WAVE_PRESETS[slug];
        // No preset means no water, rather than someone else's water.
        if (!preset) { setState('idle'); return; }
        controller = createIndustryWaves({
          canvas,
          container: host,
          preset,
          reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
          onReady: () => setState('live'),
          onFailure: () => setState('idle'),
        });
      })
      .catch(() => setState('idle'));

    return () => { cancelled = true; setState('idle'); controller?.destroy(); };
  }, [slug]);

  return (
    <div
      ref={hostRef}
      className={'ry2-intro-waves' + (state === 'live' ? ' is-live' : state === 'pending' ? ' is-pending' : '')}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className={state === 'live' ? 'is-live' : ''} />
    </div>
  );
}
