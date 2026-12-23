'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReylixThreeController } from './ReylixThreeScene';

type Status = 'loading' | 'interactive' | 'fallback';

/** Render the real Three.js sculpture by default when possible.
 * Static art exists only as a progressive fallback for WebGL failures or saver mode.
 * No paid rendering, CDN asset, external API, or new tracking.
 */
export default function OrbitalCore() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const regionRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<ReylixThreeController | null>(null);
  const [status, setStatus] = useState<Status>('loading');
  const [posterReady, setPosterReady] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);
  const [motion, setMotion] = useState(true);
  const [requested, setRequested] = useState(false);
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const saver = Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
    setSaving(saver);
    if (reduced) setMotion(false);
    // Reduced motion asks for less movement, not for a photograph of the product.
    // Only an explicit data-saver preference drops to the still.
    if (saver) setStatus('fallback');
  }, []);

  useEffect(() => {
    let disposed = false;
    const canvas = canvasRef.current;
    const region = regionRef.current;
    if (!canvas || !region) return;
    // Saver/reduced-motion must land on a TERMINAL state. Returning here while the
    // status is still 'loading' strands the component forever: effect order means this
    // effect first runs with saving=false (setting 'loading' and starting the import),
    // then re-runs once saving flips true, disposing that import and returning — so
    // neither onReady nor onFailure ever fires and the badge reads INITIALIZING 3D
    // for the rest of the session. Set the fallback before returning, and only mark
    // 'loading' once we are actually committed to loading.
    if (saving && !requested) { setStatus('fallback'); return; }
    setStatus('loading');

    // Three.js code is split into a separate client chunk to avoid blocking the rest of the site.
    import('./ReylixThreeScene')
      .then(({ createReylixThreeScene }) => {
        if (disposed || !canvas.isConnected) return;
        controllerRef.current = createReylixThreeScene({
          canvas,
          container: region,
          activeArea: (region.closest('.ry2-cine') as HTMLElement | null)
            ?? document.querySelector<HTMLElement>('.ry2-cine')
            ?? region,
          reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
          onReady: () => { if (!disposed) { setStatus('interactive'); setReason(''); } },
          onFailure: (error) => { if (!disposed) { setStatus('fallback'); setReason(error); } },
        });
      })
      .catch(() => { if (!disposed) { setStatus('fallback'); setReason('Unable to initialize 3D'); } });

    return () => {
      disposed = true;
      controllerRef.current?.destroy();
      controllerRef.current = null;
    };
  }, [saving, requested]);

  useEffect(() => { controllerRef.current?.setMotion(motion); }, [motion]);
  const retry = useCallback(() => { setStatus('loading'); setRequested(p => !p); }, []);

  return (
    <div className={'rv2-world rv2-world3d rv2-threeWorld ' + (posterReady && status !== 'interactive' ? 'rv2-hasStill' : '')} ref={regionRef}>
      <div className="rv2-spotlight" aria-hidden="true" />
      <canvas
        ref={canvasRef}
        className={'rv2-realCanvas rv2-threeCanvas ' + (status === 'interactive' ? 'rv2-activeCanvas' : '')}
        aria-label="Interactive three-dimensional chrome orbital rings surrounding a luminous blue crystalline Reylix R. Drag to rotate."
        role="img"
      />
      {status !== 'interactive' && !posterFailed && (
        <picture>
          <source media="(max-width: 640px)" srcSet="/reylix-v2/cinematic-mobile.webp" />
          <img
            className={'rv2-cinematicStill ' + (posterReady ? 'rv2-cinematicReady' : '')}
            src="/reylix-v2/cinematic-desktop.webp"
            alt=""
            loading="eager"
            decoding="async"
            draggable={false}
            onLoad={() => setPosterReady(true)}
            onError={() => setPosterFailed(true)}
          />
        </picture>
      )}
      {status !== 'interactive' && !posterReady && (
        <div className="rv2-orbitSet" aria-hidden="true">
          <div className="rv2-metalRing rv2-ringOne" />
          <div className="rv2-metalRing rv2-ringTwo" />
          <div className="rv2-metalRing rv2-ringThree" />
          <div className="rv2-energy" />
          <div className="rv2-cube"><span>R</span></div>
        </div>
      )}
      <div className="rv2-visualControls" aria-live="polite">
        <span>{status === 'interactive' ? 'LIVE THREE.JS 3D' : status === 'fallback' ? 'CINEMATIC VISUAL' : 'INITIALIZING 3D'}</span>
        {status === 'fallback' && <button type="button" onClick={retry} title={reason || 'Try enabling hardware graphics'}>Try live 3D</button>}
        {status === 'interactive' && <button type="button" onClick={() => setMotion(v => !v)} aria-pressed={motion}>{motion ? 'Pause motion' : 'Play motion'}</button>}
      </div>
    </div>
  );
}
