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
    if (seen || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    setGone(false);
    document.documentElement.style.overflow = 'hidden';
    let v = 0, raf = 0, done = false;
    const tick = () => {
      // Ease toward 100 rather than marching linearly: a steady bar reads as fake, and this
      // lands near the point the scene is usually ready.
      v += Math.max(0.5, (100 - v) * 0.028);
      if (v >= 99.5) { v = 100; done = true; }
      setPct(Math.round(v));
      if (!done) raf = requestAnimationFrame(tick);
      else {
        window.setTimeout(() => {
          setGone(true);
          document.documentElement.style.overflow = '';
          try { sessionStorage.setItem('ry2-arrived', '1'); } catch { /* private mode */ }
        }, 520);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); document.documentElement.style.overflow = ''; };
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
