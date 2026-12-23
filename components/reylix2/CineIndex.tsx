'use client';

import { useEffect, useState } from 'react';
import { cineAudio } from './CineAudio';

export type IndexEntry = {
  key: string;
  label: string;
  anchor: string;
  chapter: number;
};

/**
 * The chapter index.
 *
 * In the deck there is no scrolling to track and nothing for this to collide with: it is
 * simply where you are and where you can go. The slide-out panel it used to open is gone -
 * each chapter now shows that content full screen, so a summary of it was a second copy of
 * the same thing, and two copies drift apart.
 */
export function CineIndex({ entries }: { entries: IndexEntry[] }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const read = () => setActive(Number(document.documentElement.dataset.chapter ?? 0));
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-chapter'] });
    return () => mo.disconnect();
  }, []);

  const go = (e: IndexEntry) => {
    window.dispatchEvent(new CustomEvent('ry2:chapter', { detail: e.chapter }));
    // Reduced motion keeps the ordinary page, where the anchor is the right behaviour.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.querySelector(e.anchor)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (cineAudio.isOn()) cineAudio.advance();
  };

  return (
    <nav className="ry2-cine-index" aria-label="Chapters">
      {entries.map(e => (
        <button
          key={e.key}
          type="button"
          className={active === e.chapter ? 'is-on' : ''}
          aria-current={active === e.chapter ? 'true' : undefined}
          onPointerEnter={() => { if (cineAudio.isOn()) cineAudio.hover(); }}
          onClick={() => go(e)}
        >
          {e.label}
        </button>
      ))}
    </nav>
  );
}
