import { useEffect, useRef } from 'react';

/*
 * One motion language for the whole kit, so nothing feels like a different hand made it.
 *
 *  - State changes (hover, focus, press): 150ms, ease-out. Use `transition` / `transitionAll`.
 *  - Things that appear (menu, popover, modal, drawer, toast): they ENTER with a short, soft move
 *    that shows where they came from, 160-220ms, decelerating. They leave instantly (people
 *    waiting on an exit animation is wasted time).
 *  - Reduced motion: no movement at all; things simply appear.
 *
 * Motion only ever answers something the person did, or announces something that needs attention.
 */
export const transition = 'transition-colors duration-150 ease-out motion-reduce:transition-none';
export const transitionAll =
  'transition-[color,background-color,border-color,box-shadow,transform,opacity] duration-150 ease-out motion-reduce:transition-none';

export type EnterKind = 'pop' | 'slide-up' | 'slide-left' | 'slide-right' | 'fade';

const FRAMES: Record<EnterKind, { keyframes: Keyframe[]; duration: number }> = {
  pop: { keyframes: [{ opacity: 0, transform: 'scale(0.97) translateY(4px)' }, { opacity: 1, transform: 'none' }], duration: 160 },
  'slide-up': { keyframes: [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], duration: 200 },
  'slide-left': { keyframes: [{ transform: 'translateX(-28px)', opacity: 0.6 }, { transform: 'none', opacity: 1 }], duration: 220 },
  'slide-right': { keyframes: [{ transform: 'translateX(28px)', opacity: 0.6 }, { transform: 'none', opacity: 1 }], duration: 220 },
  fade: { keyframes: [{ opacity: 0 }, { opacity: 1 }], duration: 140 },
};

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/** Play the standard entrance on an element. Returns the animation (or undefined when skipped). */
export function enter(el: Element | null | undefined, kind: EnterKind = 'pop'): Animation | undefined {
  if (!el || typeof (el as HTMLElement).animate !== 'function' || prefersReducedMotion()) return undefined;
  const { keyframes, duration } = FRAMES[kind];
  return el.animate(keyframes, { duration, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', fill: 'backwards' });
}

/** Attach the returned ref to the element that appears; it plays its entrance whenever `active` turns true. */
export function useEnter<T extends HTMLElement>(active: boolean, kind: EnterKind = 'pop') {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (!active) return;
    const a = enter(ref.current, kind);
    return () => a?.cancel();
  }, [active, kind]);
  return ref;
}
