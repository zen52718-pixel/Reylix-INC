'use client';

import { useEffect } from 'react';

/**
 * The interactions the hero chrome implies but cannot express in CSS alone.
 *
 * Everything here is additive: with the script absent the page still reads and works, the
 * index simply shows its first item and clicks have no ripple.
 */
export function CineMotion() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const index = document.querySelector<HTMLElement>('.ry2-cine-index');
    const items = index ? [...index.querySelectorAll<HTMLElement>('span')] : [];
    const cleanups: Array<() => void> = [];

    // --- the chapter index follows the page ---------------------------------------------
    if (items.length) {
      const sections = [...document.querySelectorAll<HTMLElement>('.ry2-cine, section.ry2-section')].slice(0, items.length);
      if (sections.length > 1) {
        const mark = (n: number) => items.forEach((el, i) => el.classList.toggle('is-on', i === n));
        const observer = new IntersectionObserver(entries => {
          // The section occupying the middle of the viewport wins, not merely the last one
          // to cross a line - otherwise short sections never take the highlight.
          let best = -1, bestArea = 0;
          entries.forEach(e => {
            const i = sections.indexOf(e.target as HTMLElement);
            if (i >= 0 && e.intersectionRatio > bestArea) { bestArea = e.intersectionRatio; best = i; }
          });
          if (best >= 0) mark(best);
        }, { threshold: [0.12, 0.3, 0.55, 0.8], rootMargin: '-15% 0px -35% 0px' });
        sections.forEach(s => observer.observe(s));
        cleanups.push(() => observer.disconnect());

        // Hold the index on screen past the hero so it reads as a spine for the whole page.
        const onScroll = () => {
          const pastHero = window.scrollY > window.innerHeight * 0.55;
          index!.classList.toggle('is-pinned', pastHero);
          const last = sections[sections.length - 1];
          const done = last ? last.getBoundingClientRect().bottom < window.innerHeight * 0.4 : false;
          index!.classList.toggle('is-away', done);
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
        cleanups.push(() => window.removeEventListener('scroll', onScroll));
      }
    }

    // --- click leaves a mark --------------------------------------------------------------
    if (!reduced) {
      const onClick = (e: MouseEvent) => {
        const t = e.target as HTMLElement | null;
        if (!t || !t.closest('a,button')) return;
        const dot = document.createElement('span');
        dot.className = 'ry2-ripple';
        dot.style.left = `${e.clientX}px`;
        dot.style.top = `${e.clientY}px`;
        document.body.appendChild(dot);
        window.setTimeout(() => dot.remove(), 620);
      };
      window.addEventListener('click', onClick, { passive: true });
      cleanups.push(() => window.removeEventListener('click', onClick));
    }

    return () => cleanups.forEach(fn => fn());
  }, []);

  return null;
}
