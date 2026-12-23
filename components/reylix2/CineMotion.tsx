'use client';

import { useEffect } from 'react';
import { cineAudio } from './CineAudio';

/**
 * Everything the cinematic hero does that CSS cannot express.
 *
 * All of it is additive. With the script absent the page still scrolls, every beat is
 * readable, the index is a plain list of working anchors, and the sound toggle is inert.
 */
export function CineMotion() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const off: Array<() => void> = [];

    // ---- hero beats follow scroll through the pinned track ---------------------------
    const track = document.querySelector<HTMLElement>('.ry2-cine-track');
    const beats = [...document.querySelectorAll<HTMLElement>('.ry2-cine-beat')];
    if (track && beats.length > 1 && !reduced) {
      const pips = document.createElement('div');
      pips.className = 'ry2-cine-pips';
      pips.setAttribute('aria-hidden', 'true');
      beats.forEach(() => pips.appendChild(document.createElement('i')));
      document.querySelector('.ry2-cine-copy')?.insertBefore(pips, document.querySelector('.ry2-cine-actions'));
      const dots = [...pips.querySelectorAll('i')];

      let current = -1;
      const apply = () => {
        const r = track.getBoundingClientRect();
        const span = Math.max(1, r.height - window.innerHeight);
        const p = Math.min(0.9999, Math.max(0, -r.top / span));
        // Hold each beat for its full share rather than cross-fading continuously: a message
        // that is always half-faded is a message nobody reads.
        const n = Math.floor(p * beats.length);
        if (n !== current) {
          current = n;
          beats.forEach((b, i) => {
            b.classList.toggle('is-on', i === n);
            if (i !== n) b.setAttribute('aria-hidden', 'true'); else b.removeAttribute('aria-hidden');
          });
          dots.forEach((d, i) => d.classList.toggle('is-on', i === n));
          if (cineAudio.isOn()) cineAudio.advance();
        }
      };
      let queued = 0;
      const onScroll = () => { if (!queued) queued = requestAnimationFrame(() => { queued = 0; apply(); }); };
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll, { passive: true });
      apply();
      off.push(() => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); });
    }

    // ---- the index tracks the page and navigates it -----------------------------------
    const links = [...document.querySelectorAll<HTMLAnchorElement>('.ry2-cine-index a')];
    if (links.length) {
      const targets = links.map(a => document.querySelector<HTMLElement>(a.getAttribute('href') || ''));
      const mark = () => {
        const mid = window.innerHeight * 0.42;
        let active = -1;
        targets.forEach((t, i) => { if (t && t.getBoundingClientRect().top <= mid) active = i; });
        links.forEach((a, i) => a.classList.toggle('is-on', i === active));
      };
      let q = 0;
      const onScroll = () => { if (!q) q = requestAnimationFrame(() => { q = 0; mark(); }); };
      window.addEventListener('scroll', onScroll, { passive: true });
      mark();
      off.push(() => window.removeEventListener('scroll', onScroll));

      links.forEach(a => {
        const over = () => { if (cineAudio.isOn()) cineAudio.hover(); };
        a.addEventListener('pointerenter', over);
        off.push(() => a.removeEventListener('pointerenter', over));
      });
    }

    // ---- sound ------------------------------------------------------------------------
    const toggle = document.querySelector<HTMLButtonElement>('[data-sound]');
    if (toggle) {
      const onToggle = () => {
        const next = !cineAudio.isOn();
        cineAudio.setOn(next);
        toggle.setAttribute('aria-pressed', String(next));
        const label = toggle.querySelector('i');
        if (label) label.textContent = next ? 'ON' : 'OFF';
      };
      toggle.addEventListener('click', onToggle);
      off.push(() => toggle.removeEventListener('click', onToggle));
    }

    if (!reduced) {
      const onOver = (e: Event) => {
        const t = (e.target as HTMLElement | null)?.closest('a,button');
        if (t && cineAudio.isOn() && !t.closest('.ry2-cine-index')) cineAudio.hoverSoft();
      };
      const onClick = (e: MouseEvent) => {
        const t = (e.target as HTMLElement | null)?.closest('a,button');
        if (!t) return;
        if (cineAudio.isOn()) cineAudio.click();
        const dot = document.createElement('span');
        dot.className = 'ry2-ripple';
        dot.style.left = `${e.clientX}px`;
        dot.style.top = `${e.clientY}px`;
        document.body.appendChild(dot);
        window.setTimeout(() => dot.remove(), 620);
      };
      document.addEventListener('pointerenter', onOver, { capture: true, passive: true });
      window.addEventListener('click', onClick, { passive: true });
      off.push(() => {
        document.removeEventListener('pointerenter', onOver, { capture: true } as EventListenerOptions);
        window.removeEventListener('click', onClick);
      });
    }

    return () => off.forEach(fn => fn());
  }, []);

  return null;
}
