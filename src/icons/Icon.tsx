import * as React from 'react';
import type { ComponentType, SVGProps } from 'react';

export type IconSize = 'xs' | 'sm' | 'md' | 'lg';

/** Pixel size per token: xs 12, sm 16, md 20, lg 24. */
export const iconSizes: Record<IconSize, number> = { xs: 12, sm: 16, md: 20, lg: 24 };

/** The ONE stroke width used by every Pasipoti icon. */
export const ICON_STROKE_WIDTH = 1.75;

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'ref' | 'as'> {
  /** A lucide icon component, e.g. `Search`. */
  as: ComponentType<SVGProps<SVGSVGElement> & { size?: number | string; strokeWidth?: number | string }>;
  size?: IconSize;
  /** Accessible name. When omitted the icon is decorative (aria-hidden). */
  label?: string;
}

/**
 * Uniform icon wrapper. Colour comes from currentColor, so style it with
 * `text-icon` / `text-icon-subtle` classes.
 */
export function Icon({ as: Glyph, size = 'md', label, className, ...rest }: IconProps) {
  const px = iconSizes[size];
  const a11y = label
    ? { role: 'img' as const, 'aria-label': label }
    : { 'aria-hidden': true as const, focusable: false as const };
  return (
    <Glyph
      {...rest}
      {...a11y}
      size={px}
      width={px}
      height={px}
      strokeWidth={ICON_STROKE_WIDTH}
      color="currentColor"
      className={className}
    />
  );
}
