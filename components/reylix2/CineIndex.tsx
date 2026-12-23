'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { cineAudio } from './CineAudio';

export type IndexEntry = {
  key: string;
  label: string;
  anchor: string;
  kicker: string;
  title: string;
  lede: string;
  items: Array<{ name: string; body: string }>;
  cta: { href: string; label: string };
};

/**
 * The page spine.
 *
 * It began as five decorative words that did nothing. Now each one opens what that part of
 * the page actually contains, so the index answers "what do you do" without making anyone
 * scroll first - and it still marks where you are while you read.
 */
export function CineIndex({ entries }: { entries: IndexEntry[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  const panelRef = useRef<HTMLDivElement | null>(null);

  // Mark the section holding the upper third of the viewport.
  useEffect(() => {
    const targets = entries.map(e => () => document.querySelector<HTMLElement>(e.anchor));
    let queued = 0;
    const mark = () => {
      queued = 0;
      const line = window.innerHeight * 0.42;
      let n = 0;
      targets.forEach((get, i) => { const el = get(); if (el && el.getBoundingClientRect().top <= line) n = i; });
      setActive(n);
    };
    // Visible in the hero always; past it only where the layout leaves a side rail, since
    // the content container runs to 1450px and the index would otherwise sit on the cards.
    const rail = window.matchMedia('(min-width: 1500px)');
    const nav = document.querySelector<HTMLElement>('.ry2-cine-index');
    const show = () => {
      if (!nav) return;
      const past = window.scrollY > window.innerHeight * 0.75;
      nav.classList.toggle('is-visible', !past || rail.matches);
    };
    const onScroll = () => { if (!queued) queued = requestAnimationFrame(() => { mark(); show(); }); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    mark(); show();
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, [entries]);

  // Escape closes; so does a click outside the panel.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(null); };
    const onDown = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (panelRef.current && !panelRef.current.contains(t) && !t.closest('.ry2-cine-index')) setOpen(null);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onDown);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('mousedown', onDown); };
  }, [open]);

  const entry = entries.find(e => e.key === open) ?? null;

  return (
    <>
      <nav className="ry2-cine-index" aria-label="What Reylix does">
        {entries.map((e, i) => (
          <button
            key={e.key}
            type="button"
            className={(i === active ? 'is-on' : '') + (open === e.key ? ' is-open' : '')}
            aria-expanded={open === e.key}
            onPointerEnter={() => { if (cineAudio.isOn()) cineAudio.hover(); }}
            onClick={() => { setOpen(open === e.key ? null : e.key); if (cineAudio.isOn()) cineAudio.advance(); }}
          >
            {e.label}
          </button>
        ))}
      </nav>

      <div className={'ry2-cine-panel' + (entry ? ' is-open' : '')} ref={panelRef} aria-hidden={!entry}>
        {entry && (
          <>
            <div className="ry2-cine-panel-head">
              <span>{entry.kicker}</span>
              <button type="button" onClick={() => setOpen(null)} aria-label="Close">✕</button>
            </div>
            <h2>{entry.title}</h2>
            <p className="ry2-cine-panel-lede">{entry.lede}</p>
            <ul>
              {entry.items.map(it => (
                <li key={it.name}><strong>{it.name}</strong><span>{it.body}</span></li>
              ))}
            </ul>
            <Link className="ry2-cine-panel-cta" href={entry.cta.href} onClick={() => setOpen(null)}>
              {entry.cta.label} <span aria-hidden="true">↗</span>
            </Link>
          </>
        )}
      </div>
    </>
  );
}
