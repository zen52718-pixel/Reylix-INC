'use client';

import { useEffect, useState } from 'react';

/**
 * The arrival. A site that simply appears has no first moment; this gives one, and covers
 * the seconds the WebGL scene needs to compile shaders and settle.
 *
 * Shown once per tab, not once per navigation: on the second page a progress bar is theatre
 * and the visitor is waiting for content they already decided to look at.
 */
export function Preloader() {
  const [pct, setPct] = useState(0);
  const [gone, setGone] = useState(true);

  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem('ry2-arrived') === '1'; } catch { seen = false; }
    if (seen) return;

    setGone(false);
    // Drive the count from the clock, not from frames. Counting per animation frame ties
    // how long the visitor waits to how fast their machine paints: the slower the device,
    // the longer this sits over the page - which is backwards, and on a struggling phone
    // it meant many seconds of an overlay eating every tap.
    const span = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 500 : 1100;
    const t0 = performance.now();
    let raf = 0;
    const finish = () => {
      setPct(100);
      setGone(true);
      try { sessionStorage.setItem('ry2-arrived', '1'); } catch { /* private mode */ }
    };
    // A ceiling the counter cannot miss, however badly the main thread is behind.
    const ceiling = window.setTimeout(finish, span + 900);
    const tick = () => {
      const t = Math.min(1, (performance.now() - t0) / span);
      // Ease out: a straight ramp reads as fake.
      setPct(Math.round((1 - Math.pow(1 - t, 2.2)) * 100));
      if (t < 1) raf = requestAnimationFrame(tick);
      else window.setTimeout(finish, 380);
    };
    raf = requestAnimationFrame(tick);
    // If the page is already up before the count ends, stop covering it. A loading screen
    // that outlasts the loading is just a delay we chose to add.
    const onReady = () => window.setTimeout(finish, 120);
    if (document.readyState === 'complete') onReady();
    else window.addEventListener('load', onReady, { once: true });
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(ceiling);
      window.removeEventListener('load', onReady);
    };
  }, []);

  if (gone && pct === 0) return null;

  return (
    <div className={'ry2-pre' + (gone ? ' is-done' : '')} aria-hidden="true">
      <div className="ry2-pre-inner">
        <span className="ry2-pre-mark">REYLIX<i>INC</i></span>
        <div className="ry2-pre-track"><span style={{ transform: `scaleX(${pct / 100})` }} /></div>
        <div className="ry2-pre-meta"><span>PREPARING THE SYSTEM</span><b>{String(pct).padStart(3, '0')}%</b></div>
      </div>
    </div>
  );
}
