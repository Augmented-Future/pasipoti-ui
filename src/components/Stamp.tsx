import React, { useEffect, useId, useRef } from 'react';

export type StampSize = 'sm' | 'md' | 'lg';

export interface StampProps {
  /** What happened, one word if you can: "Enrolled", "Paid", "Submitted". Shown on the lower arc. */
  label?: string;
  /** Small line in the middle under the tick: usually the date. */
  caption?: string;
  size?: StampSize;
  /** Play the press-down animation on mount (and whenever `replayKey` changes). Default true. */
  animate?: boolean;
  /** Change this value to press the stamp again. */
  replayKey?: string | number;
  /** Give a tiny haptic tick on touch devices when the stamp lands. */
  haptic?: boolean;
  /** Text on the upper arc. Default "Pasipoti". */
  brand?: string;
  className?: string;
}

const PX: Record<StampSize, number> = { sm: 64, md: 112, lg: 168 };

/*
 * The Pasipoti stamp: the one moment of ceremony in the product.
 *
 * Why: the name means passport, and a finished enrolment, payment or submission deserves a
 * confirmation that feels physical and official, not a generic green tick. Everything around
 * it stays quiet so this is the memorable moment.
 *
 * Detail that matters:
 *  - single ink colour (currentColor, navy by default) with `mix-blend-multiply` so it prints
 *    into the page like real ink, and a speckle + wobble filter so edges are not vector-perfect;
 *  - slightly off-axis (-8deg) like a hand-pressed stamp, never perfectly level;
 *  - one press (scale down onto the page, tiny rebound), then the tick draws itself;
 *  - reduced-motion users get the settled stamp with no movement;
 *  - the label is a real accessible name, the artwork is decorative.
 */
export const Stamp: React.FC<StampProps> = ({
  label = 'Done',
  caption,
  size = 'md',
  animate = true,
  replayKey,
  haptic = false,
  brand = 'Pasipoti',
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const rootRef = useRef<HTMLSpanElement>(null);
  const tickRef = useRef<SVGPathElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);

  const text = label.trim().toUpperCase();
  const brandText = brand.trim().toUpperCase();
  // Keep the lower arc readable for long labels (Kinyarwanda/French run long).
  const labelSize = Math.max(7, Math.min(11.5, 118 / Math.max(text.length, 1) / 1.05));
  const brandSize = Math.max(7, Math.min(11.5, 100 / Math.max(brandText.length, 1) / 1.05));
  // Caption must sit inside the inner ring (about 46 units wide at its baseline).
  const captionSize = caption ? Math.max(4.6, Math.min(6.4, 44 / (caption.length * 0.62))) : 6.4;
  const px = PX[size];
  const accessibleName = [label, caption].filter(Boolean).join(', ');

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !animate) return;
    if (typeof root.animate !== 'function') return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const press = root.animate(
      [
        { transform: 'rotate(-16deg) scale(1.7)', opacity: 0 },
        { transform: 'rotate(-9deg) scale(0.93)', opacity: 1, offset: 0.58 },
        { transform: 'rotate(-6deg) scale(1.025)', opacity: 1, offset: 0.8 },
        { transform: 'rotate(-8deg) scale(1)', opacity: 1 },
      ],
      { duration: 420, easing: 'cubic-bezier(0.22, 0.9, 0.3, 1)', fill: 'backwards' },
    );

    const ring = ringRef.current;
    const impact =
      ring && typeof ring.animate === 'function'
        ? ring.animate(
            [
              { opacity: 0, transform: 'scale(1)' },
              { opacity: 0.32, transform: 'scale(1)', offset: 0.5 },
              { opacity: 0, transform: 'scale(1.22)' },
            ],
            { duration: 520, easing: 'ease-out', fill: 'backwards' },
          )
        : undefined;

    const tick = tickRef.current;
    const len = tick?.getTotalLength?.() ?? 40;
    const draw =
      tick && typeof tick.animate === 'function'
        ? tick.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], {
            duration: 260,
            delay: 240,
            easing: 'ease-out',
            fill: 'backwards',
          })
        : undefined;
    if (tick) tick.style.strokeDasharray = String(len);

    if (haptic && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      const t = window.setTimeout(() => navigator.vibrate?.(12), 230);
      return () => {
        window.clearTimeout(t);
        press.cancel();
        impact?.cancel();
        draw?.cancel();
      };
    }
    return () => {
      press.cancel();
      impact?.cancel();
      draw?.cancel();
    };
  }, [animate, replayKey, haptic]);

  const bottomId = `${uid}-b`;
  const topId = `${uid}-t`;
  const filterId = `${uid}-ink`;

  return (
    <span
      ref={rootRef}
      role="img"
      aria-label={accessibleName}
      className={`inline-block shrink-0 select-none text-fg-brand mix-blend-multiply ${className}`.trim()}
      style={{ width: px, height: px, transform: 'rotate(-8deg)' }}
    >
      <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" focusable="false" className="overflow-visible">
        <defs>
          <filter id={filterId} x="-8%" y="-8%" width="116%" height="116%">
            {/* Ink speckle: a few pin-holes where the ink did not take. */}
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4" result="grain" />
            <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.7 1.95" result="holes" />
            <feComposite in="SourceGraphic" in2="holes" operator="in" result="inked" />
            {/* Slight wobble so no edge is vector-perfect. */}
            <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="9" result="wob" />
            <feDisplacementMap in="inked" in2="wob" scale="1.8" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <path id={topId} d="M 18,50 A 32,32 0 0 1 82,50" />
          <path id={bottomId} d="M 6,50 A 44,44 0 0 0 94,50" />
        </defs>

        <circle ref={ringRef} cx="50" cy="50" r="48" fill="none" stroke="currentColor" strokeWidth="1" opacity="0" style={{ transformOrigin: '50px 50px' }} />

        <g filter={`url(#${filterId})`} fill="currentColor" stroke="currentColor" opacity="0.92">
          <circle cx="50" cy="50" r="48" fill="none" strokeWidth="2.4" />
          <circle cx="50" cy="50" r="44.6" fill="none" strokeWidth="0.8" />
          <circle cx="50" cy="50" r="30" fill="none" strokeWidth="1" />

          <text fontSize={brandSize} fontWeight="700" letterSpacing="2.2" stroke="none" textAnchor="middle" fontFamily="var(--pds-font-brand)">
            <textPath href={`#${topId}`} startOffset="50%">{brandText}</textPath>
          </text>
          <text fontSize={labelSize} fontWeight="700" letterSpacing="1.6" stroke="none" textAnchor="middle" fontFamily="var(--pds-font-brand)">
            <textPath href={`#${bottomId}`} startOffset="50%">{text}</textPath>
          </text>

          {/* Two small stars where the arcs meet, as on a real entry stamp. */}
          <path d="M 12,50 l1.2,-2.6 l1.2,2.6 l-1.2,2.6 z" stroke="none" />
          <path d="M 87.6,50 l1.2,-2.6 l1.2,2.6 l-1.2,2.6 z" stroke="none" />

          <path ref={tickRef} d={caption ? "M 36,45 L 46,55 L 65,33" : "M 36,50 L 46,60 L 65,38"} fill="none" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" />
          {caption && (
            <text x="50" y="68" fontSize={captionSize} fontWeight="600" letterSpacing="0.4" stroke="none" textAnchor="middle" fontFamily="var(--pds-font-brand)">
              {caption}
            </text>
          )}
        </g>
      </svg>
    </span>
  );
};

Stamp.displayName = 'PasipotiStamp';
