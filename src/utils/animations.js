import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Runs GSAP page entrance, staggered KPI cards, floating ornaments,
 * and ScrollTrigger section reveals inside a scoped gsap.context().
 * Cleans up automatically on unmount without conflicting with React.
 */
export function usePageGsap(containerRef, deps = []) {
  useEffect(() => {
    if (!containerRef?.current || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const heroes = gsap.utils.toArray('.gsap-hero');
      if (heroes.length) {
        gsap.from(heroes, {
          y: 16,
          opacity: 0,
          duration: 0.45,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        });
      }

      const cards = gsap.utils.toArray('.gsap-stat-card');
      if (cards.length) {
        gsap.from(cards, {
          y: 18,
          opacity: 0,
          scale: 0.98,
          duration: 0.42,
          stagger: 0.06,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        });
      }

      const staggerItems = gsap.utils.toArray('.gsap-stagger-item');
      if (staggerItems.length) {
        gsap.from(staggerItems, {
          y: 14,
          opacity: 0,
          duration: 0.38,
          stagger: 0.05,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        });
      }

      const floaters = gsap.utils.toArray('.gsap-float');
      if (floaters.length) {
        gsap.to(floaters, {
          y: -8,
          duration: 3.4,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          stagger: 0.5,
        });
      }

      const sections = gsap.utils.toArray('.gsap-reveal');
      sections.forEach((sec) => {
        gsap.from(sec, {
          y: 20,
          opacity: 0,
          duration: 0.45,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sec,
            start: 'top 92%',
            once: true,
          },
        });
      });
    }, containerRef);

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

export { gsap, ScrollTrigger };
