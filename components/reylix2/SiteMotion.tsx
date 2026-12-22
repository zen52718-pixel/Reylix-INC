'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/** Progressive enhancement: content is visible with JS disabled and prefers-reduced-motion. */
export function SiteMotion() {
  const pathname = usePathname();
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('.ry2');
    if (!root) return;
    // Preserve keyboard navigation when transitioning between Next.js routes.
    root.querySelectorAll<HTMLDetailsElement>('.ry2-mobile-menu[open]').forEach(menu => {menu.open = false});
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const progress = root.querySelector<HTMLElement>('.ry2-site-progress');
    let scheduled = 0;
    const refresh = () => {
      scheduled = 0;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (progress) progress.style.setProperty('--ry2-progress', String(Math.min(1,window.scrollY/max)));
    };
    const onScroll = () => {if (!scheduled) scheduled = window.requestAnimationFrame(refresh)};
    refresh();
    window.addEventListener('scroll',onScroll,{passive:true});
    window.addEventListener('resize',onScroll,{passive:true});
    if (reduced || !('IntersectionObserver' in window)) {
      return () => {window.removeEventListener('scroll',onScroll);window.removeEventListener('resize',onScroll);window.cancelAnimationFrame(scheduled)};
    }
    const targets = root.querySelectorAll<HTMLElement>([
      '.ry2-master-section-head', '.ry2-master-manifesto-grid', '.ry2-master-system-display',
      '.ry2-master-solutions-heading','.ry2-master-solution-card',
      '.ry2-master-industries-heading','.ry2-master-industry-row',
      '.ry2-master-process-heading','.ry2-master-process-steps article',
      '.ry2-master-path','.ry2-master-closing .ry2-container',
      '.ry2-page-intro .ry2-intro-grid','.ry2-section-title','.ry2-service-row',
      '.ry2-values-grid article','.ry2-industry-row','.ry2-contact-grid',
    ].join(','));
    const io = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        (entry.target as HTMLElement).classList.add('ry2-visible');
        io.unobserve(entry.target);
      }
    },{threshold:.065,rootMargin:'0px 0px -35px 0px'});
    targets.forEach((target,i) => {
      target.classList.add('ry2-reveal');
      target.style.setProperty('--ry2-stagger',`${(i%3)*45}ms`);
      if (target.getBoundingClientRect().top < window.innerHeight*.92) target.classList.add('ry2-visible');
      else io.observe(target);
    });
    root.classList.add('ry2-motion-ready');
    // Pointer light is visual only, not tracking or analytics.
    let pointerFrame = 0;
    const pointer = (event: PointerEvent) => {
      if (event.pointerType==='touch' || pointerFrame) return;
      pointerFrame = requestAnimationFrame(() => {
        pointerFrame = 0;
        root.style.setProperty('--ry2-pointer-x',`${((event.clientX/window.innerWidth)-.5)*22}px`);
        root.style.setProperty('--ry2-pointer-y',`${((event.clientY/window.innerHeight)-.5)*16}px`);
      });
    };
    window.addEventListener('pointermove',pointer,{passive:true});
    return () => {
      io.disconnect();root.classList.remove('ry2-motion-ready');
      window.removeEventListener('scroll',onScroll);window.removeEventListener('resize',onScroll);
      window.removeEventListener('pointermove',pointer);window.cancelAnimationFrame(scheduled);window.cancelAnimationFrame(pointerFrame);
      targets.forEach(target=>{target.classList.remove('ry2-reveal','ry2-visible');target.style.removeProperty('--ry2-stagger')});
    };
  },[pathname]);
  return null;
}
