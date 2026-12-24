'use client';

import { useEffect } from 'react';

/**
 * TEMPORARY, paired with /api/diag. Measures this browser rather than mine. Everything here
 * is wrapped so that a failure is silent: a diagnostic must never be the thing that breaks
 * the page it is diagnosing.
 */
export function Diag() {
  useEffect(() => {
    let done = false;
    const t0 = performance.now();

    const gpu = () => {
      try {
        const c = document.createElement('canvas');
        const gl = (c.getContext('webgl2') || c.getContext('webgl')) as WebGLRenderingContext | null;
        if (!gl) return { webgl: false };
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const renderer = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
        const vendor = ext ? gl.getParameter(ext.UNMASKED_VENDOR_WEBGL) : gl.getParameter(gl.VENDOR);
        const lose = gl.getExtension('WEBGL_lose_context');
        if (lose) lose.loseContext();
        return { webgl: true, renderer: String(renderer), vendor: String(vendor) };
      } catch { return { webgl: 'error' }; }
    };

    // When each scene actually comes up on THIS machine, not on mine.
    const liveAt: Record<string, number> = {};
    const watchLive = setInterval(() => {
      const hero = document.querySelector('.ry2-cine canvas, canvas');
      const waves = document.querySelector('.ry2-intro-waves');
      if (hero && !liveAt.hero && hero.classList.contains('is-live')) liveAt.hero = Math.round(performance.now() - t0);
      if (waves && !liveAt.waves && waves.classList.contains('is-live')) liveAt.waves = Math.round(performance.now() - t0);
    }, 120);

    let lost = 0, restored = 0;
    const onLost = () => { lost++; };
    const onRestored = () => { restored++; };
    document.querySelectorAll('canvas').forEach(c => {
      c.addEventListener('webglcontextlost', onLost);
      c.addEventListener('webglcontextrestored', onRestored);
    });

    // Frame intervals as this machine experiences them, while the owner scrolls.
    const gaps: number[] = [];
    let prev = performance.now(), raf = 0;
    const tick = (now: number) => { gaps.push(now - prev); prev = now; raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);

    const send = () => {
      if (done) return; done = true;
      cancelAnimationFrame(raf); clearInterval(watchLive);
      const s = gaps.slice(2).sort((a, b) => a - b);
      const at = (p: number) => (s.length ? Math.round(s[Math.min(s.length - 1, Math.floor(s.length * p))] ?? 0) : -1);
      const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
      const body = {
        path: location.pathname,
        gpu: gpu(),
        dpr: devicePixelRatio, vw: innerWidth, vh: innerHeight,
        reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
        cores: navigator.hardwareConcurrency ?? null,
        ua: navigator.userAgent.slice(0, 150),
        frames: { n: s.length, median: at(0.5), p90: at(0.9), worst: s.length ? Math.round(s[s.length - 1] ?? 0) : -1,
                  over50ms: s.filter(g => g > 50).length, over150ms: s.filter(g => g > 150).length },
        sceneLiveMs: liveAt,
        contextLost: lost, contextRestored: restored,
        scrolled: Math.round(scrollY),
        ttfbMs: nav ? Math.round(nav.responseStart) : null,
        loadMs: nav ? Math.round(nav.loadEventEnd) : null,
      };
      try {
        const blob = new Blob([JSON.stringify(body)], { type: 'application/json' });
        if (!navigator.sendBeacon('/api/diag', blob)) {
          fetch('/api/diag', { method: 'POST', body: JSON.stringify(body), headers: { 'content-type': 'application/json' }, keepalive: true }).catch(() => {});
        }
      } catch { /* a diagnostic that throws is worse than none */ }
    };

    const timer = setTimeout(send, 14000);
    addEventListener('pagehide', send);
    return () => { clearTimeout(timer); cancelAnimationFrame(raf); clearInterval(watchLive); removeEventListener('pagehide', send); };
  }, []);
  return null;
}
