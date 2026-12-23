'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { cineAudio } from './CineAudio';

/**
 * The chapter deck.
 *
 * The page does not scroll. Chapters occupy the viewport one at a time and replace each
 * other, which is what gives the reference site its rhythm: every section gets its own
 * moment instead of sliding past on the way to the next.
 *
 * Three things this must not break, and that a naive scroll-jack does:
 *
 *  - Every chapter stays in the DOM. Hidden with opacity and visibility, never unmounted
 *    and never display:none, so the markup a crawler and a screen reader see is the whole
 *    page, not the one screen a visitor happens to be on.
 *  - A chapter taller than the viewport scrolls inside itself. Without that, a form or a
 *    long list becomes unreachable on a short screen, which is the usual way this pattern
 *    fails on phones.
 *  - Keyboard works: arrows, page keys, home and end, and moving focus into a chapter
 *    brings that chapter forward.
 */
export function ChapterDeck({ count, onChange }: { count: number; onChange?: (i: number) => void }) {
  const [index, setIndex] = useState(0);
  const lock = useRef(false);
  const idx = useRef(0);

  const go = useCallback((n: number) => {
    const next = Math.max(0, Math.min(count - 1, n));
    if (next === idx.current) return;
    idx.current = next;
    setIndex(next);
    onChange?.(next);
    if (cineAudio.isOn()) cineAudio.advance();
    lock.current = true;
    window.setTimeout(() => { lock.current = false; }, 780);
  }, [count, onChange]);

  // The deck runs for everyone. Reduced motion asks for less movement, not for a different
  // site, so under it the chapters cross-fade in place with no travel and nothing else
  // changes. Gating the controller off here while the chapter layout stayed on left the
  // hero alone on screen with the rest of the page absolute and hidden behind it.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('ry2-decked');
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => root.classList.toggle('ry2-still', mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => {
      mq.removeEventListener('change', sync);
      root.classList.remove('ry2-decked', 'ry2-still');
    };
  }, []);

  useEffect(() => {
    const deck = document.querySelector<HTMLElement>('.ry2-deck');
    if (!deck) return;
    const chapters = () => [...deck.querySelectorAll<HTMLElement>('.ry2-chapter')];

    // A chapter that overflows owns the wheel until it reaches its own edge.
    const atEdge = (el: HTMLElement, dir: number) => {
      const room = el.scrollHeight - el.clientHeight;
      if (room < 12) return true;
      return dir > 0 ? el.scrollTop >= room - 2 : el.scrollTop <= 2;
    };

    const onWheel = (e: WheelEvent) => {
      const cur = chapters()[idx.current];
      const dir = e.deltaY > 0 ? 1 : -1;
      if (cur && !atEdge(cur, dir)) return;        // let the chapter scroll itself
      e.preventDefault();
      if (lock.current || Math.abs(e.deltaY) < 8) return;
      go(idx.current + dir);
    };

    let touchY = 0;
    const onTouchStart = (e: TouchEvent) => { touchY = e.touches[0]?.clientY ?? 0; };
    const onTouchMove = (e: TouchEvent) => {
      const cur = chapters()[idx.current];
      const dy = touchY - (e.touches[0]?.clientY ?? 0);
      const dir = dy > 0 ? 1 : -1;
      if (cur && !atEdge(cur, dir)) return;
      if (Math.abs(dy) < 48 || lock.current) return;
      e.preventDefault();
      go(idx.current + dir);
      touchY = e.touches[0]?.clientY ?? 0;
    };

    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && /input|textarea|select/i.test(t.tagName)) return;
      const map: Record<string, number> = {
        ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1,
      };
      if (e.key in map) { e.preventDefault(); go(idx.current + map[e.key]!); }
      else if (e.key === 'Home') { e.preventDefault(); go(0); }
      else if (e.key === 'End') { e.preventDefault(); go(count - 1); }
      else if (e.key === ' ' && !e.shiftKey) { e.preventDefault(); go(idx.current + 1); }
    };

    // Tabbing into a hidden chapter must bring it forward, or focus goes somewhere invisible.
    const onFocusIn = (e: FocusEvent) => {
      const el = (e.target as HTMLElement)?.closest<HTMLElement>('.ry2-chapter');
      if (!el) return;
      const n = chapters().indexOf(el);
      if (n >= 0 && n !== idx.current) go(n);
    };

    deck.addEventListener('wheel', onWheel, { passive: false });
    deck.addEventListener('touchstart', onTouchStart, { passive: true });
    deck.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('keydown', onKey);
    document.addEventListener('focusin', onFocusIn);
    return () => {
      deck.removeEventListener('wheel', onWheel);
      deck.removeEventListener('touchstart', onTouchStart);
      deck.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('focusin', onFocusIn);
    };
  }, [count, go]);

  // Paint the active chapter and tell the page which one it is.
  useEffect(() => {
    const chapters = [...document.querySelectorAll<HTMLElement>('.ry2-chapter')];
    chapters.forEach((el, i) => {
      el.classList.toggle('is-on', i === index);
      el.setAttribute('aria-hidden', i === index ? 'false' : 'true');
      if (i !== index) el.scrollTop = 0;
    });
    document.documentElement.dataset.chapter = String(index);
    document.documentElement.style.setProperty('--ry2-chapter', String(index));
    document.documentElement.style.setProperty('--ry2-chapter-n', String(Math.max(1, count - 1)));
  }, [index, count]);

  // Let anything else on the page drive the deck (the index, in-page links).
  useEffect(() => {
    const handler = (e: Event) => {
      const n = (e as CustomEvent<number>).detail;
      if (typeof n === 'number') go(n);
    };
    window.addEventListener('ry2:chapter', handler as EventListener);
    return () => window.removeEventListener('ry2:chapter', handler as EventListener);
  }, [go]);

  // The deck sits below the header, and how far below is the header's own height - which
  // is not a constant: it is shorter on phones. A hard-coded 80px put the first line of
  // every chapter behind a 71px header there. Measure it, and keep measuring.
  useEffect(() => {
    const header = document.querySelector<HTMLElement>('.ry2-header');
    if (!header) return;
    const apply = () => {
      const h = Math.round(header.getBoundingClientRect().height);
      if (h > 0) document.documentElement.style.setProperty('--ry2-deck-top', `${h}px`);
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(header);
    window.addEventListener('resize', apply);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', apply);
      document.documentElement.style.removeProperty('--ry2-deck-top');
    };
  }, []);

  // In the deck the page does not scroll, so every in-page link was dead: the hash
  // changed and nothing moved. Send each one to the chapter that holds its target.
  useEffect(() => {
    const chapterOf = (hash: string) => {
      if (!hash || hash === '#') return -1;
      let target: Element | null = null;
      // A hash can be anything a user typed; an invalid selector must not throw here.
      try { target = document.querySelector(hash); } catch { return -1; }
      const n = target?.closest<HTMLElement>('.ry2-chapter')?.dataset.chapter;
      return n == null ? -1 : Number(n);
    };
    const onClick = (e: MouseEvent) => {
      // Leave modified clicks alone: they open tabs and windows, which is not ours to take.
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target instanceof Element ? e.target.closest('a[href^="#"]') : null;
      if (!link) return;
      const n = chapterOf(link.getAttribute('href') ?? '');
      if (n < 0) return;
      e.preventDefault();
      go(n);
    };
    const onHash = () => { const n = chapterOf(window.location.hash); if (n >= 0) go(n); };
    document.addEventListener('click', onClick);
    window.addEventListener('hashchange', onHash);
    // Someone who arrives on /#capabilities should land there, not on the hero.
    onHash();
    return () => {
      document.removeEventListener('click', onClick);
      window.removeEventListener('hashchange', onHash);
    };
  }, [go]);

  return null;
}
